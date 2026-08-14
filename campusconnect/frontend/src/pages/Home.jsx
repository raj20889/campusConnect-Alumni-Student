import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="container page-shell fade-in">
      <section className="hero-shell">
        <div className="hero-grid">
          <div>
            <span className="hero-kicker">Verified campus network</span>
            <h1 className="hero-title">
              College life, but make it <span>premium</span>.
            </h1>
            <p className="hero-copy">
              Alumni and students connect in a clean, fast workspace to handle marksheets,
              transcripts, certificates, NOCs and campus help without the old-school clutter.
            </p>
            <div className="hero-actions">
              {!user && (
                <>
                  <Link to="/register">
                    <button>Start now</button>
                  </Link>
                  <Link to="/login">
                    <button className="secondary">Log in</button>
                  </Link>
                </>
              )}

              {user && user.role === "alumni" && (
                <Link to="/colleges">
                  <button>Find verified students</button>
                </Link>
              )}

              {user && user.role === "student" && user.verificationStatus === "pending" && (
                <span className="badge pending">Pending admin verification</span>
              )}

              {user && user.role === "student" && user.verificationStatus === "approved" && (
                <Link to="/requests">
                  <button>Open my requests</button>
                </Link>
              )}
            </div>
          </div>

          <div className="hero-metrics">
            <div className="metric-card floating-card">
              <span className="metric-value">3 roles</span>
              <span className="metric-label">Alumni, student, admin</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">Real-time</span>
              <span className="metric-label">Requests, chat and ratings</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">Verified</span>
              <span className="metric-label">Students appear only after approval</span>
            </div>
          </div>
        </div>
      </section>

      <h2 className="section-title">What it feels like</h2>
      <div className="grid">
        {[
          ["Glass UI", "Soft cards, blur, glow and depth."],
          ["Fast flow", "Register, verify, request, chat."],
          ["Modern trust", "Admin approvals and visible status."],
        ].map(([title, text]) => (
          <div key={title} className="card">
            <strong>{title}</strong>
            <p className="muted">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
