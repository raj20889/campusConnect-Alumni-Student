import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ["alumni", "student", "admin"], required: true },

    // Common to alumni & student
    college: { type: mongoose.Schema.Types.ObjectId, ref: "College" },

    // Student-only fields
    collegeIdCardUrl: { type: String }, // uploaded ID proof
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    branch: { type: String },
    year: { type: String },

    // Rating aggregate (for students)
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
