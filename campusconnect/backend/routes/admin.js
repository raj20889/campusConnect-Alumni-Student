import express from "express";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();
router.use(protect, requireRole("admin"));

// GET /api/admin/students?status=pending
router.get("/students", async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { role: "student" };
    if (status) filter.verificationStatus = status;

    const students = await User.find(filter)
      .select("-password")
      .populate("college", "name")
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/students/:id/verify  body: { status: 'approved' | 'rejected' }
router.patch("/students/:id/verify", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "status must be approved or rejected" });
    }

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      { verificationStatus: status },
      { new: true }
    ).select("-password");

    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/users/:id/deactivate  (remove fake accounts)
router.patch("/users/:id/deactivate", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
