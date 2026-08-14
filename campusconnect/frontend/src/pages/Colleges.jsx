import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { normalizeCollegeRecord, sortCollegeRecords } from "../utils/colleges";

export default function Colleges() {
  const [colleges, setColleges] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadColleges = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await api.get("/colleges", { params: { search } });
        const nextColleges = sortCollegeRecords(
          res.data.map((college) => normalizeCollegeRecord(college)).filter((college) => {
          const term = search.trim().toLowerCase();
          if (!term) return true;
          return [college.name, college.displayName, college.city, college.state]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(term));
        })
        );

        setColleges(nextColleges);
      } catch {
        setError("Could not load colleges right now.");
      } finally {
        setLoading(false);
      }
    };

    loadColleges();
  }, [search]);

  return (
    <div className="container page-shell fade-in">
      <div className="page-hero">
        <span className="hero-kicker">Alumni discovery</span>
        <h2 className="section-title" style={{ marginTop: 10 }}>
          Select a college
        </h2>
        <p className="page-subtitle">Pick a campus and open its verified student pool.</p>
      </div>

      <div className="form-group" style={{ maxWidth: 360 }}>
        <input
          placeholder="Search colleges..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <p className="muted">Loading colleges...</p>}
      {error && <p className="muted">{error}</p>}

      <div className="grid">
        {colleges.map((c) => (
          <div
            key={c.value}
            className="card floating-card"
            style={{ cursor: "pointer" }}
            onClick={() => navigate(`/colleges/${c.value}/students`)}
          >
            <strong>{c.displayName}</strong>
            <p className="muted">
              {c.city}
              {c.city && c.state ? ", " : ""}
              {c.state}
            </p>
          </div>
        ))}
        {!loading && colleges.length === 0 && !error && <p className="muted">No colleges found.</p>}
      </div>
    </div>
  );
}
