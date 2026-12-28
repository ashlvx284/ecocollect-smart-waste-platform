import express from "express";
import { CollectionRequest, Category, Notification } from "../models/index.js";
import { protect, authorizeRoles } from "../middleware/authmiddleware.js";

const router = express.Router();

// Helper: Generate unique request number
const genReqNumber = () => `REQ-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

// 1. Customer: Create new collection request
router.post("/", protect, authorizeRoles("CUSTOMER"), async (req, res) => {
  try {
    const { items, area, pickupAddress, preferredDate, preferredTimeSlot, instructions } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ message: "Select at least one category." });

    let estimatedFee = 0;
    const formattedItems = [];

    for (const item of items) {
      const cat = await Category.findById(item.category);
      if (!cat || !cat.isActive) return res.status(400).json({ message: "Invalid or inactive category." });
      const weight = Number(item.estimatedWeight);
      estimatedFee += weight * cat.pricePerKg;
      formattedItems.push({
        category: cat._id,
        categoryName: cat.name,
        unitPrice: cat.pricePerKg,
        estimatedWeight: weight,
        description: item.description || "",
        wasteImage: item.wasteImage || "",
      });
    }

    const request = await CollectionRequest.create({
      requestNumber: genReqNumber(),
      customer: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items: formattedItems,
      area,
      pickupAddress,
      preferredDate,
      preferredTimeSlot,
      instructions,
      estimatedFee: Math.round(estimatedFee * 100) / 100,
    });

    await Notification.create({
      userId: req.user.id,
      title: "Request Submitted",
      message: `Your request ${request.requestNumber} has been submitted.`,
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 2. Get requests (Role-based + Search/Filter/Sort)
router.get("/", protect, async (req, res) => {
  try {
    const { status, paymentStatus, search, sort = "-createdAt" } = req.query;
    const filter = {};

    if (req.user.role === "CUSTOMER") filter.customer = req.user.id;
    if (req.user.role === "OPERATOR") filter.operator = req.user.id;
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (search) {
      filter.$or = [
        { requestNumber: { $regex: search, $options: "i" } },
        { customerName: { $regex: search, $options: "i" } },
      ];
    }

    const requests = await CollectionRequest.find(filter)
      .populate("area", "name city")
      .sort(sort);
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Get single request details (Ownership check)
router.get("/:id", protect, async (req, res) => {
  try {
    const request = await CollectionRequest.findById(req.params.id).populate("area", "name city");
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (req.user.role === "CUSTOMER" && request.customer !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    if (req.user.role === "OPERATOR" && request.operator !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. Customer/Admin: Cancel request (before collection)
router.patch("/:id/cancel", protect, async (req, res) => {
  try {
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (req.user.role === "CUSTOMER" && request.customer !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({ message: "Cannot cancel after collection has started." });
    }
    request.status = "CANCELLED";
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 5. Admin: Approve & Assign Operator
router.patch("/:id/approve", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const { operatorId, operatorName } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.operator = operatorId;
    request.operatorName = operatorName;
    request.status = "APPROVED";
    await request.save();

    await Notification.insertMany([
      { userId: request.customer, title: "Request Approved", message: `Request ${request.requestNumber} approved and assigned to ${operatorName}.` },
      { userId: operatorId, title: "New Assignment", message: `You have been assigned request ${request.requestNumber}.` },
    ]);

    res.json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 6. Admin: Reject request
router.patch("/:id/reject", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const { reason } = req.body;
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "REJECTED";
    request.rejectionReason = reason || "Rejected by admin";
    await request.save();

    await Notification.create({
      userId: request.customer,
      title: "Request Rejected",
      message: `Request ${request.requestNumber} was rejected: ${request.rejectionReason}`,
    });

    res.json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 7. Operator: Confirm pickup schedule
router.patch("/:id/schedule", protect, authorizeRoles("OPERATOR"), async (req, res) => {
  try {
    const { confirmedDate, confirmedTimeSlot } = req.body;
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.user.id });
    if (!request) return res.status(404).json({ message: "Assigned request not found" });

    request.confirmedDate = confirmedDate;
    request.confirmedTimeSlot = confirmedTimeSlot;
    request.status = "SCHEDULED";
    await request.save();

    await Notification.create({
      userId: request.customer,
      title: "Pickup Scheduled",
      message: `Pickup for ${request.requestNumber} is scheduled on ${new Date(confirmedDate).toDateString()}.`,
    });

    res.json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 8. Operator: Record actual weight & calculate final fee
router.patch("/:id/collect", protect, authorizeRoles("OPERATOR"), async (req, res) => {
  try {
    const { items, collectionProofImage, collectionNotes } = req.body;
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.user.id });
    if (!request) return res.status(404).json({ message: "Assigned request not found" });

    let finalFee = 0;
    request.items = request.items.map((item) => {
      const updated = items.find((i) => i.itemId === item._id.toString());
      if (updated) {
        item.actualWeight = Number(updated.actualWeight);
      }
      finalFee += item.actualWeight * item.unitPrice;
      return item;
    });

    request.collectionProofImage = collectionProofImage || "";
    request.collectionNotes = collectionNotes || "";
    request.collectionDate = new Date();
    request.finalFee = Math.round(finalFee * 100) / 100;
    request.status = "AWAITING_PAYMENT";
    await request.save();

    await Notification.create({
      userId: request.customer,
      title: "Waste Collected - Payment Due",
      message: `Final fee for ${request.requestNumber} is ৳${request.finalFee}. Please pay to complete.`,
    });

    res.json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 9. Operator: Record recycling data
router.patch("/:id/recycle", protect, authorizeRoles("OPERATOR"), async (req, res) => {
  try {
    const { itemId, recyclableWeight, nonRecyclableWeight, recyclingCenter, processingNotes } = req.body;
    const request = await CollectionRequest.findOne({ _id: req.params.id, operator: req.user.id });
    if (!request) return res.status(404).json({ message: "Assigned request not found" });
    if (request.paymentStatus !== "PAID") {
      return res.status(400).json({ message: "Payment must be completed before recording recycling." });
    }

    const item = request.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const rec = Number(recyclableWeight);
    const nonRec = Number(nonRecyclableWeight);
    if (Math.abs(rec + nonRec - item.actualWeight) > 0.01) {
      return res.status(400).json({ message: "Recyclable + Non-recyclable must equal Actual Collected Weight." });
    }

    item.recyclableWeight = rec;
    item.nonRecyclableWeight = nonRec;
    item.recyclingCenter = recyclingCenter || "";
    item.processingNotes = processingNotes || "";
    item.processingStatus = "PROCESSED";

    const allProcessed = request.items.every((i) => i.processingStatus === "PROCESSED");
    if (allProcessed) {
      request.status = "COMPLETED";
      await Notification.create({
        userId: request.customer,
        title: "Collection Completed",
        message: `All waste from ${request.requestNumber} has been sorted and recycled!`,
      });
    }

    await request.save();
    res.json(request);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;