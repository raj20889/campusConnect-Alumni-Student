import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Colleges from "./pages/Colleges";
import Students from "./pages/Students";
import Requests from "./pages/Requests";
import RequestDetail from "./pages/RequestDetail";
import AdminPanel from "./pages/AdminPanel";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/colleges"
            element={
              <ProtectedRoute roles={["alumni", "admin"]}>
                <Colleges />
              </ProtectedRoute>
            }
          />
          <Route
            path="/colleges/:collegeId/students"
            element={
              <ProtectedRoute roles={["alumni", "admin"]}>
                <Students />
              </ProtectedRoute>
            }
          />
          <Route
            path="/requests"
            element={
              <ProtectedRoute roles={["alumni", "student"]}>
                <Requests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute roles={["alumni", "student"]}>
                <RequestDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminPanel />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
