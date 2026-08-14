import express from "express";
import College from "../models/College.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

// GET /api/colleges  (public list, used for the select dropdown)
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search ? { name: { $regex: search, $options: "i" } } : {};
    const colleges = await College.find(filter).sort({ name: 1 });
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/colleges  (admin only)
router.post("/", protect, requireRole("admin"), async (req, res) => {
  try {
    const { name, city, state } = req.body;
    const college = await College.create({ name, city, state });
    res.status(201).json(college);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
