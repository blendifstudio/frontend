import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../config";

export default function SignupPage({ setUser }) {
  const [username, setUsername] = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole]       = useState("student"); // 👈 NEW: default to student
  const [error, setError]     = useState("");
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !email.trim() || !password.trim()) {
      setError("Fill in all fields.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/signup`, {
        method: "POST",
        credentials: "include", // ✅ required for Passport sessions
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, role }) // 👈 include role
      });

      const data = await res.json();

      if (res.ok) {
        // Backend returns user object directly → store it
        setUser(data);
        navigate(data.role === "teacher" ? "/teacher/dashboard" : "/student/assessment");
      } else {
        setError(data.message || data.error || "Signup failed.");
      }
    } catch (err) {
      setError("Sign up failed: " + err.message);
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
          
          <h3 className="fw-bold mb-4" style={{ color: "#1e40af", fontSize: "1.5rem" }}>Create Account</h3>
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
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoFocus
            />
            <input
              className="form-control mb-3"
              type="email"
              style={{
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "1rem"
              }}
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            
            {/* 👇 NEW: Role Selector */}
            <div className="mb-3">
              <label className="form-label text-start d-block mb-2" style={{ color: "#475569", fontSize: "0.95rem", fontWeight: "500" }}>
                I am a:
              </label>
              <div className="btn-group w-100" role="group">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setRole("student")}
                  style={{
                    background: role === "student" 
                      ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
                      : "#f1f5f9",
                    color: role === "student" ? "#fff" : "#64748b",
                    border: `2px solid ${role === "student" ? "#3b82f6" : "#cbd5e1"}`,
                    fontWeight: "600",
                    borderRadius: "10px 0 0 10px",
                    padding: "12px",
                    transition: "all 0.3s ease"
                  }}
                >
                  👨‍🎓 Student
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setRole("teacher")}
                  style={{
                    background: role === "teacher" 
                      ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
                      : "#f1f5f9",
                    color: role === "teacher" ? "#fff" : "#64748b",
                    border: `2px solid ${role === "teacher" ? "#3b82f6" : "#cbd5e1"}`,
                    fontWeight: "600",
                    borderRadius: "0 10px 10px 0",
                    padding: "12px",
                    transition: "all 0.3s ease"
                  }}
                >
                  👩‍🏫 Teacher
                </button>
              </div>
            </div>

            <input
              type="password"
              className="form-control mb-4"
              style={{
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "1rem"
              }}
              placeholder="Password"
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
              Sign Up
            </button>
          </form>
          <div className="mt-4" style={{ color: "#64748b" }}>
            Already have an account?{" "}
            <Link 
              to="/login" 
              style={{ 
                color: "#3b82f6", 
                textDecoration: "none",
                fontWeight: "600",
                transition: "color 0.3s ease"
              }}
              onMouseOver={(e) => e.target.style.color = "#2563eb"}
              onMouseOut={(e) => e.target.style.color = "#3b82f6"}
            >
              Log In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
