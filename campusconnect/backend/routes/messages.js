import express from "express";
import Message from "../models/Message.js";
import Request from "../models/Request.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const assertParty = async (requestId, userId) => {
  const request = await Request.findById(requestId);
  if (!request) return null;
  const isParty =
    String(request.alumni) === String(userId) || String(request.student) === String(userId);
  return isParty ? request : null;
};

// GET /api/messages/:requestId  (chat only unlocks once request is accepted)
router.get("/:requestId", protect, async (req, res) => {
  try {
    const request = await assertParty(req.params.requestId, req.user._id);
    if (!request) return res.status(403).json({ message: "Not authorized" });
    if (request.status === "pending") {
      return res.status(403).json({ message: "Chat unlocks once the request is accepted" });
    }

    const messages = await Message.find({ request: req.params.requestId })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/messages/:requestId  body: { text }
router.post("/:requestId", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: "text is required" });

    const request = await assertParty(req.params.requestId, req.user._id);
    if (!request) return res.status(403).json({ message: "Not authorized" });
    if (request.status === "pending") {
      return res.status(403).json({ message: "Chat unlocks once the request is accepted" });
    }

    const message = await Message.create({
      request: req.params.requestId,
      sender: req.user._id,
      text: text.trim(),
    });
    const populated = await message.populate("sender", "name role");

    // Emit via socket.io if available
    const io = req.app.get("io");
    if (io) io.to(req.params.requestId).emit("newMessage", populated);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
