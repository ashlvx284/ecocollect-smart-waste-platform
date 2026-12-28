import express from "express";
import { GoogleGenAI } from "@google/genai";
import { CollectionRequest, Payment, Notification } from "../models/index.js";
import { protect, authorizeRoles } from "../middleware/authmiddleware.js";

const router = express.Router();

// ============ 1. GEMINI AI CHATBOT ============
router.post("/ai/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message,
      config: {
        systemInstruction:
          "You are EcoCollect Assistant, a helpful waste management and recycling guide. Explain waste categories (plastic, paper, glass, metal, organic, e-waste), recycling tips, and how to submit a waste pickup request. Never invent fake user records, payment data, or platform statistics.",
      },
    });

    res.json({ reply: response.text });
  } catch (err) {
    res.status(500).json({ message: "AI service error", error: err.message });
  }
});

// ============ 2. PAYMENT ============
router.post("/payments/create", protect, authorizeRoles("CUSTOMER"), async (req, res) => {
  try {
    const { requestId, method = "CARD" } = req.body;
    const request = await CollectionRequest.findOne({ _id: requestId, customer: req.user.id });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.paymentStatus === "PAID") return res.status(400).json({ message: "Already paid." });
    if (request.status !== "AWAITING_PAYMENT") {
      return res.status(400).json({ message: "Request is not awaiting payment." });
    }

    const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const payment = await Payment.create({
      request: request._id,
      requestNumber: request.requestNumber,
      customer: req.user.id,
      transactionId,
      amount: request.finalFee,
      method,
      status: "PAID",
    });

    request.paymentStatus = "PAID";
    request.status = "PAID";
    await request.save();

    await Notification.create({
      userId: req.user.id,
      title: "Payment Successful",
      message: `Payment of ৳${payment.amount} for ${request.requestNumber} verified (TXN: ${transactionId}).`,
    });

    res.status(201).json({ message: "Payment verified successfully!", payment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/payments/my", protect, async (req, res) => {
  try {
    const filter = req.user.role === "ADMIN" ? {} : { customer: req.user.id };
    const payments = await Payment.find(filter).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ============ 3. NOTIFICATIONS ============
router.get("/notifications", protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ============ 4. ADMIN AGGREGATION STATS ============
router.get("/admin/stats", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const [statusCounts, wasteStats, revenueStats] = await Promise.all([
      CollectionRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      CollectionRequest.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.categoryName",
            totalCollected: { $sum: "$items.actualWeight" },
            totalRecycled: { $sum: "$items.recyclableWeight" },
            totalNonRecycled: { $sum: "$items.nonRecyclableWeight" },
          },
        },
      ]),
      Payment.aggregate([
        { $match: { status: "PAID" } },
        { $group: { _id: null, totalRevenue: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      statusCounts,
      wasteStats,
      totalRevenue: revenueStats[0]?.totalRevenue || 0,
      paidTransactions: revenueStats[0]?.count || 0,
    });
  } catch (err) {
    console.error("AI ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;