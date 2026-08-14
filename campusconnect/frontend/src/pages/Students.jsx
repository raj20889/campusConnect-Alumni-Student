import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

export default function Students() {
  const { collegeId } = useParams();
  const [students, setStudents] = useState([]);
  const [activeStudent, setActiveStudent] = useState(null);
  const [form, setForm] = useState({ taskType: "marksheet", description: "", proposedAmount: "" });
  const [status, setStatus] = useState("");

  useEffect(() => {
    api.get("/students", { params: { college: collegeId } }).then((res) => setStudents(res.data));
  }, [collegeId]);

  const openRequestForm = (student) => {
    setActiveStudent(student);
    setStatus("");
    setForm({ taskType: "marksheet", description: "", proposedAmount: "" });
  };

  const sendRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post("/requests", {
        studentId: activeStudent._id,
        taskType: form.taskType,
        description: form.description,
        proposedAmount: form.proposedAmount ? Number(form.proposedAmount) : undefined,
      });
      setStatus("Request sent! Track it under 'My requests'.");
      setActiveStudent(null);
    } catch (err) {
      setStatus(err.response?.data?.message || "Failed to send request");
    }
  };

  return (
    <div className="container page-shell fade-in">
      <div className="page-hero">
        <span className="hero-kicker">Verified talent</span>
        <h2 className="section-title" style={{ marginTop: 10 }}>
          Approved students
        </h2>
        <p className="page-subtitle">Only approved profiles are shown here for the selected college.</p>
      </div>
      {status && <p className="muted">{status}</p>}

      <div className="grid">
        {students.map((s) => (
          <div key={s._id} className="card floating-card">
            <strong>{s.name}</strong>
            <p className="muted">
              {s.branch} {s.year ? `· ${s.year}` : ""}
            </p>
            <p className="stars">
              {s.ratingCount > 0 ? `★ ${s.ratingAvg} (${s.ratingCount})` : "No ratings yet"}
            </p>
            <button onClick={() => openRequestForm(s)}>Send request</button>
          </div>
        ))}
        {students.length === 0 && (
          <p className="muted">No verified students yet for this college.</p>
        )}
      </div>

      {activeStudent && (
        <div className="card glass-panel" style={{ maxWidth: 460, marginTop: 20 }}>
          <h3>Request to {activeStudent.name}</h3>
          <form onSubmit={sendRequest}>
            <div className="form-group">
              <label>Task type</label>
              <select
                value={form.taskType}
                onChange={(e) => setForm({ ...form, taskType: e.target.value })}
              >
                <option value="marksheet">Marksheet</option>
                <option value="transcript">Transcript</option>
                <option value="certificate">Certificate</option>
                <option value="noc">NOC</option>
                <option value="verification">Verification</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what you need"
              />
            </div>
            <div className="form-group">
              <label>Proposed amount (₹, optional)</label>
              <input
                type="number"
                min="0"
                value={form.proposedAmount}
                onChange={(e) => setForm({ ...form, proposedAmount: e.target.value })}
              />
            </div>
            <div className="row">
              <button type="submit">Send request</button>
              <button type="button" className="secondary" onClick={() => setActiveStudent(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
