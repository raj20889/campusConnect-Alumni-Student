import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    alumni: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    college: { type: mongoose.Schema.Types.ObjectId, ref: "College", required: true },

    taskType: {
      type: String,
      enum: ["marksheet", "transcript", "certificate", "noc", "verification", "other"],
      default: "other",
    },
    description: { type: String, trim: true },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending",
    },

    proposedAmount: { type: Number },
    paymentStatus: {
      type: String,
      enum: ["not_applicable", "pending", "paid"],
      default: "not_applicable",
    },

    proofUrl: { type: String }, // photo/courier proof of task completion
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Request", requestSchema);
