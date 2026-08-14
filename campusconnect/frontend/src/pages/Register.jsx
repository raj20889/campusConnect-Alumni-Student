import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import {
  PUBLIC_COLLEGE_DATA_URL,
  normalizeCollegeRecord,
  normalizePublicCollege,
  sortCollegeRecords,
} from "../utils/colleges";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [colleges, setColleges] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(true);
  const [collegesError, setCollegesError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "alumni",
    college: "",
    branch: "",
    year: "",
    collegeIdCardUrl: "",
  });

  useEffect(() => {
    const loadColleges = async () => {
      try {
        const response = await fetch(PUBLIC_COLLEGE_DATA_URL);

        if (!response.ok) {
          throw new Error("Public colleges API failed");
        }

        const data = await response.json();
        const nextColleges = sortCollegeRecords(
          data.filter((college) => college.country === "India").map(normalizePublicCollege)
        );

        setColleges(nextColleges);
      } catch {
        try {
          const res = await api.get("/colleges");
          setColleges(sortCollegeRecords(res.data.map((college) => normalizeCollegeRecord(college))));
          setCollegesError("Public colleges API was unavailable, using saved colleges.");
        } catch {
          setCollegesError("Could not load colleges right now.");
        }
      } finally {
        setCollegesLoading(false);
      }
    };

    loadColleges();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      navigate(user.role === "student" ? "/requests" : "/colleges");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth-layout fade-in">
      <div className="auth-frame auth-card glass-panel">
        <span className="hero-kicker">Join the network</span>
        <h2 className="section-title" style={{ marginTop: 10 }}>
          Create your account
        </h2>
        <p className="page-subtitle">One profile for students, alumni, and moderation.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>I am a</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="alumni">Alumni</option>
              <option value="student">Current student</option>
            </select>
          </div>
          <div className="form-group">
            <label>Full name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label>College</label>
            <select
              required
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              disabled={collegesLoading}
            >
              <option value="">{collegesLoading ? "Loading colleges..." : "Select college"}</option>
              {colleges.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.displayName}
                  {c.city ? `, ${c.city}` : ""}
                  {c.state ? `, ${c.state}` : ""}
                </option>
              ))}
            </select>
            {collegesError && <p className="muted">{collegesError}</p>}
          </div>

          {form.role === "student" && (
            <>
              <div className="form-group">
                <label>Branch</label>
                <input
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Year</label>
                <input
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  placeholder="e.g. 3rd year"
                />
              </div>
              <div className="form-group">
                <label>College ID card (link/URL for now)</label>
                <input
                  value={form.collegeIdCardUrl}
                  onChange={(e) => setForm({ ...form, collegeIdCardUrl: e.target.value })}
                  placeholder="Upload elsewhere and paste the link"
                />
                <p className="muted">
                  Your account needs admin approval before alumni can find you.
                </p>
              </div>
            </>
          )}

          {error && <div className="error-text">{error}</div>}
          <button type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 12 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
