import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import College from "../models/College.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

const canonicalizeCollegeName = (collegeName = "") => {
  const normalized = collegeName.trim().toLowerCase();
  if (
    normalized === "cusat" ||
    normalized === "cusat.ac.in" ||
    normalized.includes("cochin university of science and technology")
  ) {
    return "Cochin University of Science and Technology";
  }

  return collegeName.trim();
};

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, role, college, branch, year, collegeIdCardUrl } =
      req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Name, email, password and role are required" });
    }
    if (!["alumni", "student"].includes(role)) {
      return res.status(400).json({ message: "Role must be alumni or student" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);

    let collegeId = college;
    if (college) {
      const collegeName = canonicalizeCollegeName(college);

      if (mongoose.isValidObjectId(college)) {
        const existingCollege = await College.findById(college);
        if (!existingCollege) {
          const collegeDoc = await College.findOneAndUpdate(
            { name: collegeName },
            { $setOnInsert: { name: collegeName } },
            { new: true, upsert: true }
          );
          collegeId = collegeDoc._id;
        }
      } else {
        const collegeDoc = await College.findOneAndUpdate(
          { name: collegeName },
          { $setOnInsert: { name: collegeName } },
          { new: true, upsert: true }
        );
        collegeId = collegeDoc._id;
      }
    }

    const user = await User.create({
      name,
      email,
      password: hashed,
      phone,
      role,
      college: collegeId,
      branch,
      year,
      collegeIdCardUrl,
      // students start unverified; alumni don't need document verification
      verificationStatus: role === "student" ? "pending" : "approved",
    });

    const token = signToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.json({ user: req.user });
});

export default router;
