import express from "express";
import { Category, Area, CollectionRequest } from "../models/index.js";
import { protect, authorizeRoles } from "../middleware/authmiddleware.js";

const router = express.Router();

// ============ CATEGORIES ============
// Public: Get active categories (Admin can pass ?all=true)
router.get("/categories", async (req, res) => {
  try {
    const filter = req.query.all === "true" ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ createdAt: -1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Create category
router.post("/categories", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Update category
router.put("/categories/:id", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json(category);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Delete unused category or deactivate if used
router.delete("/categories/:id", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const used = await CollectionRequest.exists({ "items.category": req.params.id });
    if (used) {
      const updated = await Category.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
      return res.json({ message: "Category is in use, so it was deactivated.", category: updated });
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ============ SERVICE AREAS ============
// Public: Get active areas (Admin can pass ?all=true)
router.get("/areas", async (req, res) => {
  try {
    const filter = req.query.all === "true" ? {} : { isActive: true };
    const areas = await Area.find(filter).sort({ createdAt: -1 });
    res.json(areas);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Create area
router.post("/areas", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const area = await Area.create(req.body);
    res.status(201).json(area);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Update area
router.put("/areas/:id", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const area = await Area.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!area) return res.status(404).json({ message: "Area not found" });
    res.json(area);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: Delete unused area or deactivate if used
router.delete("/areas/:id", protect, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const used = await CollectionRequest.exists({ area: req.params.id });
    if (used) {
      const updated = await Area.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
      return res.json({ message: "Area is in use, so it was deactivated.", area: updated });
    }
    await Area.findByIdAndDelete(req.params.id);
    res.json({ message: "Area deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;