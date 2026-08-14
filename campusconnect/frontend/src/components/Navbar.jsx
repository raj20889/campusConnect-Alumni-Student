import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="navbar">
      <Link to="/" className="brand">
        CampusConnect
      </Link>
      <div className="links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">
              <button>Register</button>
            </Link>
          </>
        )}
        {user && (
          <span className="row" style={{ gap: 10 }}>
            <span className="soft-chip">{user.role}</span>
            <span className="muted">{user.name}</span>
            {user.role === "alumni" && <Link to="/colleges">Find students</Link>}
            {user.role === "alumni" && <Link to="/requests">My requests</Link>}
            {user.role === "student" && <Link to="/requests">My requests</Link>}
            {user.role === "admin" && <Link to="/admin">Admin panel</Link>}
            <button className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
