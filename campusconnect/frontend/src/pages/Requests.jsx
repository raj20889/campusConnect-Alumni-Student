import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Requests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get("/requests/mine").then((res) => {
      setRequests(res.data);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const respond = async (id, action) => {
    await api.patch(`/requests/${id}/respond`, { action });
    load();
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container page-shell fade-in">
      <div className="page-hero">
        <span className="hero-kicker">Request hub</span>
        <h2 className="section-title" style={{ marginTop: 10 }}>
          My requests
        </h2>
        <p className="page-subtitle">Track approvals, responses and finished tasks in one place.</p>
      </div>
      {requests.length === 0 && <p className="muted">No requests yet.</p>}

      {requests.map((r) => (
        <div key={r._id} className="card floating-card">
          <div className="row between">
            <div>
              <strong>
                {user.role === "alumni" ? r.student?.name : r.alumni?.name}
              </strong>
              <p className="muted">
                {r.college?.name} · {r.taskType}
              </p>
              {r.description && <p>{r.description}</p>}
              {r.proposedAmount ? <p className="muted">Proposed: ₹{r.proposedAmount}</p> : null}
            </div>
            <span className={`badge ${r.status}`}>{r.status}</span>
          </div>

          <div className="row" style={{ marginTop: 10 }}>
            {user.role === "student" && r.status === "pending" && (
              <>
                <button className="success" onClick={() => respond(r._id, "accept")}>
                  Accept
                </button>
                <button className="danger" onClick={() => respond(r._id, "reject")}>
                  Reject
                </button>
              </>
            )}
            {(r.status === "accepted" || r.status === "completed") && (
              <Link to={`/requests/${r._id}`}>
                <button className="secondary">Open</button>
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
