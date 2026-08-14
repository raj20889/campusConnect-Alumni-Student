import { useEffect, useState } from "react";
import api from "../api";

export default function AdminPanel() {
  const [tab, setTab] = useState("pending");
  const [students, setStudents] = useState([]);
  const [newCollege, setNewCollege] = useState({ name: "", city: "", state: "" });
  const [status, setStatus] = useState("");

  const loadStudents = () => {
    api.get("/admin/students", { params: { status: tab } }).then((res) => setStudents(res.data));
  };

  useEffect(loadStudents, [tab]);

  const verify = async (id, verdict) => {
    await api.patch(`/admin/students/${id}/verify`, { status: verdict });
    loadStudents();
  };

  const addCollege = async (e) => {
    e.preventDefault();
    try {
      await api.post("/colleges", newCollege);
      setStatus("College added.");
      setNewCollege({ name: "", city: "", state: "" });
    } catch (err) {
      setStatus(err.response?.data?.message || "Failed to add college");
    }
  };

  return (
    <div className="container page-shell fade-in">
      <div className="page-hero">
        <span className="hero-kicker">Admin control room</span>
        <h2 className="section-title" style={{ marginTop: 10 }}>
          Admin panel
        </h2>
        <p className="page-subtitle">Verify students, manage colleges and keep the network clean.</p>
      </div>

      <div className="tabs">
        {["pending", "approved", "rejected"].map((t) => (
          <div key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t}
          </div>
        ))}
      </div>

      {students.map((s) => (
        <div key={s._id} className="card row between floating-card">
          <div>
            <strong>{s.name}</strong>
            <p className="muted">
              {s.email} · {s.college?.name} · {s.branch} {s.year}
            </p>
            {s.collegeIdCardUrl && (
              <a href={s.collegeIdCardUrl} target="_blank" rel="noreferrer">
                View ID card
              </a>
            )}
          </div>
          {tab === "pending" && (
            <div className="row">
              <button className="success" onClick={() => verify(s._id, "approved")}>
                Approve
              </button>
              <button className="danger" onClick={() => verify(s._id, "rejected")}>
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
      {students.length === 0 && <p className="muted">No students in this category.</p>}

      <div className="card glass-panel" style={{ marginTop: 24 }}>
        <h3>Add a college</h3>
        <form onSubmit={addCollege}>
          <div className="form-group">
            <label>Name</label>
            <input
              required
              value={newCollege.name}
              onChange={(e) => setNewCollege({ ...newCollege, name: e.target.value })}
            />
          </div>
          <div className="row">
            <div className="form-group" style={{ flex: 1 }}>
              <label>City</label>
              <input
                value={newCollege.city}
                onChange={(e) => setNewCollege({ ...newCollege, city: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>State</label>
              <input
                value={newCollege.state}
                onChange={(e) => setNewCollege({ ...newCollege, state: e.target.value })}
              />
            </div>
          </div>
          {status && <p className="muted">{status}</p>}
          <button type="submit">Add college</button>
        </form>
      </div>
    </div>
  );
}
