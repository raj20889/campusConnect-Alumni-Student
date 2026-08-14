import express from "express";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

// GET /api/students?college=<collegeId>
// Alumni-facing: only approved, active students are visible
router.get("/", protect, requireRole("alumni", "admin"), async (req, res) => {
  try {
    const { college } = req.query;
    if (!college) return res.status(400).json({ message: "college query param is required" });

    const students = await User.find({
      role: "student",
      college,
      verificationStatus: "approved",
      isActive: true,
    })
      .select("name branch year ratingAvg ratingCount")
      .sort({ ratingAvg: -1 });

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
