import express from "express";
import Request from "../models/Request.js";
import User from "../models/User.js";

import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

// POST /api/requests  (alumni sends a request to a student)
router.post("/", protect, requireRole("alumni"), async (req, res) => {
  try {
    const { studentId, taskType, description, proposedAmount } = req.body;
    if (!studentId) return res.status(400).json({ message: "studentId is required" });

    const student = await User.findOne({
      _id: studentId,
      role: "student",
      verificationStatus: "approved",
    });
    if (!student) return res.status(404).json({ message: "Verified student not found" });

    const request = await Request.create({
      alumni: req.user._id,
      student: student._id,
      college: student.college,
      taskType,
      description,
      proposedAmount,
      paymentStatus: proposedAmount ? "pending" : "not_applicable",
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/requests/mine  (both alumni and student see their own requests)
router.get("/mine", protect, requireRole("alumni", "student"), async (req, res) => {
  try {
    const filter =
      req.user.role === "alumni" ? { alumni: req.user._id } : { student: req.user._id };

    const requests = await Request.find(filter)
      .populate("alumni", "name email phone")
      .populate("student", "name email phone")
      .populate("college", "name")
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/requests/:id
router.get("/:id", protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("alumni", "name email phone")
      .populate("student", "name email phone")
      .populate("college", "name");

    if (!request) return res.status(404).json({ message: "Request not found" });

    const isParty =
      String(request.alumni._id) === String(req.user._id) ||
      String(request.student._id) === String(req.user._id);
    if (!isParty && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view this request" });
    }

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/requests/:id/respond   (student accepts/rejects) body: { action: 'accept' | 'reject' }
router.patch("/:id/respond", protect, requireRole("student"), async (req, res) => {
  try {
    const { action } = req.body;
    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({ message: "action must be accept or reject" });
    }

    const request = await Request.findOne({ _id: req.params.id, student: req.user._id });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request already responded to" });
    }

    request.status = action === "accept" ? "accepted" : "rejected";
    await request.save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/requests/:id/complete  (student marks task done, optional proof url)
router.patch("/:id/complete", protect, requireRole("student"), async (req, res) => {
  try {
    const { proofUrl } = req.body;
    const request = await Request.findOne({ _id: req.params.id, student: req.user._id });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "accepted") {
      return res.status(400).json({ message: "Only accepted requests can be completed" });
    }

    request.status = "completed";
    request.completedAt = new Date();
    if (proofUrl) request.proofUrl = proofUrl;
    if (request.paymentStatus === "pending") request.paymentStatus = "paid";
    await request.save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/requests/:id/cancel  (alumni cancels a pending request)
router.patch("/:id/cancel", protect, requireRole("alumni"), async (req, res) => {
  try {
    const request = await Request.findOne({ _id: req.params.id, alumni: req.user._id });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (!["pending", "accepted"].includes(request.status)) {
      return res.status(400).json({ message: "Request cannot be cancelled at this stage" });
    }
    request.status = "cancelled";
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
