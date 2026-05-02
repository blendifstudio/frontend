import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../config";

export default function LoginPage({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pinMode, setPinMode] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        credentials: "include", // ✅ needed for session cookies
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data); // backend returns { username, email, role }
        navigate(data.role === "teacher" ? "/teacher/dashboard" : "/student/assessment");
      } else {
        setError(data.message || data.error || "Invalid credentials.");
      }
    } catch (err) {
      setError("Login failed: " + err.message);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)",
      color: "#1e293b",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div className="container">
        <div className="card p-5 mx-auto text-center glass-card" style={{
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          border: "2px solid #3b82f6",
          borderRadius: "20px",
          maxWidth: "450px",
          boxShadow: "0 8px 32px rgba(59, 130, 246, 0.2)"
        }}>
          <div className="mb-4">
            <div style={{ 
              fontSize: "3rem",
              background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text"
            }}>📊</div>
            <h2 className="fw-bold mt-2 mb-2" style={{ 
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontSize: "2rem"
            }}>NumInsight</h2>
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>AI Learning Intelligence Platform</p>
          </div>
          
          <h3 className="fw-bold mb-3" style={{ color: "#1e40af", fontSize: "1.5rem" }}>Welcome Back</h3>

          {/* Login mode toggle */}
          <div className="d-flex gap-2 mb-4 justify-content-center">
            <button
              type="button"
              onClick={() => { setPinMode(false); setError(""); setPassword(""); }}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "10px",
                border: `2px solid ${!pinMode ? "#3b82f6" : "#cbd5e1"}`,
                background: !pinMode ? "rgba(59,130,246,0.1)" : "transparent",
                color: !pinMode ? "#3b82f6" : "#94a3b8",
                fontWeight: "600",
                fontSize: "0.85rem",
                cursor: "pointer"
              }}
            >
              🔐 Normal Login
            </button>
            <button
              type="button"
              onClick={() => { setPinMode(true); setError(""); setPassword(""); }}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "10px",
                border: `2px solid ${pinMode ? "#8b5cf6" : "#cbd5e1"}`,
                background: pinMode ? "rgba(139,92,246,0.1)" : "transparent",
                color: pinMode ? "#8b5cf6" : "#94a3b8",
                fontWeight: "600",
                fontSize: "0.85rem",
                cursor: "pointer"
              }}
            >
              🔢 Student PIN
            </button>
          </div>
          {error && (
            <div className="alert mb-3" style={{ 
              backgroundColor: "rgba(239, 68, 68, 0.1)", 
              border: "1px solid #ef4444",
              borderRadius: "10px",
              color: "#dc2626" 
            }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} autoComplete="off">
            <input
              className="form-control mb-3"
              style={{ 
                backgroundColor: "#f8fafc", 
                color: "#1e293b", 
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "1rem"
              }}
              placeholder={pinMode ? "Username (given by teacher)" : "Username"}
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoFocus
            />
            <input
              type={pinMode ? "text" : "password"}
              inputMode={pinMode ? "numeric" : undefined}
              maxLength={pinMode ? 4 : undefined}
              className="form-control mb-4"
              style={{ 
                backgroundColor: "#f8fafc", 
                color: "#1e293b", 
                border: `1px solid ${pinMode ? "#8b5cf6" : "#cbd5e1"}`,
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: pinMode ? "1.5rem" : "1rem",
                letterSpacing: pinMode ? "0.3em" : "normal",
                textAlign: pinMode ? "center" : "left"
              }}
              placeholder={pinMode ? "4-digit PIN" : "Password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              className="btn w-100"
              style={{ 
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "#ffffff", 
                fontWeight: "600", 
                borderRadius: "12px", 
                padding: "14px",
                fontSize: "1rem",
                border: "none",
                boxShadow: "0 4px 15px rgba(59, 130, 246, 0.4)",
                transition: "all 0.3s ease"
              }}
              type="submit"
              onMouseOver={(e) => e.target.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
            >
              Login
            </button>
          </form>
          <div className="mt-4" style={{ color: "#64748b" }}>
            Don't have an account?{" "}
            <Link 
              to="/signup" 
              style={{ 
                color: "#3b82f6", 
                textDecoration: "none",
                fontWeight: "600",
                transition: "color 0.3s ease"
              }}
              onMouseOver={(e) => e.target.style.color = "#2563eb"}
              onMouseOut={(e) => e.target.style.color = "#3b82f6"}
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
