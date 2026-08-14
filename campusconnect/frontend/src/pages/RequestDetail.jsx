import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function RequestDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);

  const load = async () => {
    const [reqRes, msgRes] = await Promise.all([
      api.get(`/requests/${id}`),
      api.get(`/messages/${id}`).catch(() => ({ data: [] })),
    ]);
    setRequest(reqRes.data);
    setMessages(msgRes.data);
  };

  useEffect(() => {
    load();
    const socket = io(SOCKET_URL);
    socketRef.current = socket;
    socket.emit("joinRequest", id);
    socket.on("newMessage", (msg) => setMessages((prev) => [...prev, msg]));
    return () => socket.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.post(`/messages/${id}`, { text });
    setText("");
  };

  const markComplete = async () => {
    const res = await api.patch(`/requests/${id}/complete`, { proofUrl });
    setRequest(res.data);
  };

  const submitRating = async (e) => {
    e.preventDefault();
    await api.post("/ratings", { requestId: id, stars: ratingStars, comment: ratingComment });
    setRatingSubmitted(true);
  };

  if (!request) return <div className="container">Loading...</div>;

  const otherParty = user.role === "alumni" ? request.student : request.alumni;

  return (
    <div className="container page-shell fade-in">
      <div className="page-hero">
        <span className="hero-kicker">Request detail</span>
        <h2 className="section-title" style={{ marginTop: 10 }}>
          Conversation and task room
        </h2>
        <p className="page-subtitle">Chat, proof, completion and rating all live here.</p>
      </div>

      <div className="card floating-card">
        <div className="row between">
          <div>
            <strong>{otherParty?.name}</strong>
            <p className="muted">
              {request.college?.name} · {request.taskType}
            </p>
          </div>
          <span className={`badge ${request.status}`}>{request.status}</span>
        </div>
        {request.description && <p>{request.description}</p>}
      </div>

      <div className="card glass-panel">
        <h3>Chat</h3>
        <div className="chat-window">
          {messages.map((m) => (
            <div
              key={m._id}
              className={`chat-bubble ${String(m.sender._id || m.sender) === String(user.id || user._id) ? "mine" : "theirs"}`}
            >
              {m.text}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <form onSubmit={sendMessage} className="row" style={{ marginTop: 10 }}>
          <input
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>
      </div>

      {user.role === "student" && request.status === "accepted" && (
        <div className="card glass-panel">
          <h3>Mark task complete</h3>
          <div className="form-group">
            <label>Proof (photo/courier link, optional)</label>
            <input value={proofUrl} onChange={(e) => setProofUrl(e.target.value)} />
          </div>
          <button className="success" onClick={markComplete}>
            Mark completed
          </button>
        </div>
      )}

      {user.role === "alumni" && request.status === "completed" && !ratingSubmitted && (
        <div className="card glass-panel">
          <h3>Rate {otherParty?.name}</h3>
          <form onSubmit={submitRating}>
            <div className="form-group">
              <label>Stars</label>
              <select value={ratingStars} onChange={(e) => setRatingStars(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea value={ratingComment} onChange={(e) => setRatingComment(e.target.value)} />
            </div>
            <button type="submit">Submit rating</button>
          </form>
        </div>
      )}

      {ratingSubmitted && <p className="muted">Thanks for rating!</p>}
    </div>
  );
}
