import express from "express";
import Rating from "../models/Rating.js";
import Request from "../models/Request.js";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

// POST /api/ratings  body: { requestId, stars, comment }
// Alumni rates the student after a request is completed
router.post("/", protect, requireRole("alumni"), async (req, res) => {
  try {
    const { requestId, stars, comment } = req.body;
    if (!requestId || !stars) {
      return res.status(400).json({ message: "requestId and stars are required" });
    }

    const request = await Request.findOne({ _id: requestId, alumni: req.user._id });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "completed") {
      return res.status(400).json({ message: "Only completed requests can be rated" });
    }

    const existing = await Rating.findOne({ request: requestId });
    if (existing) return res.status(409).json({ message: "Request already rated" });

    const rating = await Rating.create({
      request: requestId,
      fromUser: req.user._id,
      toUser: request.student,
      stars,
      comment,
    });

    // Recompute student's aggregate rating
    const student = await User.findById(request.student);
    const newCount = student.ratingCount + 1;
    const newAvg = (student.ratingAvg * student.ratingCount + stars) / newCount;
    student.ratingCount = newCount;
    student.ratingAvg = Math.round(newAvg * 10) / 10;
    await student.save();

    res.status(201).json(rating);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ratings/student/:studentId
router.get("/student/:studentId", async (req, res) => {
  try {
    const ratings = await Rating.find({ toUser: req.params.studentId })
      .populate("fromUser", "name")
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
