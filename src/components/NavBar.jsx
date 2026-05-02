import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../config";

export default function Navbar({ setUser, user }) {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await fetch(`${API_BASE}/api/logout`, {
                method: "POST",
                credentials: "include"
            });
        } catch (err) {
            console.error("Logout error:", err);
        }
        setUser(null);
        navigate("/login");
    };

    const isTeacher = user?.role === "teacher";

    return (
        <nav 
            className="navbar navbar-expand-lg px-4 py-3 shadow-sm" 
            style={{ 
                background: "linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%)",
                borderBottom: "2px solid #3b82f6"
            }}
        >
            <Link 
                className="navbar-brand fw-bold d-flex align-items-center" 
                style={{ 
                    color: "#1e40af",
                    fontSize: "1.5rem",
                    letterSpacing: "0.5px",
                    textDecoration: "none"
                }} 
                to={isTeacher ? "/teacher/dashboard" : "/student/assessment"}
            >
                <span style={{ 
                    background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    fontSize: "1.8rem",
                    marginRight: "8px"
                }}>
                    📊
                </span>
                <span>NumInsight</span>
                <span style={{ 
                    fontSize: "0.7rem", 
                    marginLeft: "8px",
                    padding: "2px 8px",
                    backgroundColor: "rgba(59, 130, 246, 0.2)",
                    borderRadius: "12px",
                    color: "#3b82f6",
                    fontWeight: "600"
                }}>
                    AI
                </span>
            </Link>
            <div className="navbar-collapse">
                <ul className="navbar-nav me-auto ms-4">
                    {/* Teacher Navigation */}
                    {isTeacher ? (
                        <>
                            <li className="nav-item">
                                <Link 
                                    style={{ 
                                        color: "#1e40af", 
                                        fontWeight: "500",
                                        transition: "all 0.3s ease",
                                        padding: "8px 16px",
                                        borderRadius: "8px"
                                    }} 
                                    className="nav-link"
                                    onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                                    onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                                    to="/teacher/dashboard"
                                >
                                    📊 Dashboard
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link 
                                    style={{ 
                                        color: "#1e40af", 
                                        fontWeight: "500",
                                        transition: "all 0.3s ease",
                                        padding: "8px 16px",
                                        borderRadius: "8px"
                                    }} 
                                    className="nav-link"
                                    onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                                    onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                                    to="/teacher/leaderboard"
                                >
                                    🏆 Leaderboard
                                </Link>
                            </li>
                        </>
                    ) : (
                        /* Student Navigation */
                        <>
                            <li className="nav-item">
                                <Link 
                                    style={{ 
                                        color: "#1e40af", 
                                        fontWeight: "500",
                                        transition: "all 0.3s ease",
                                        padding: "8px 16px",
                                        borderRadius: "8px"
                                    }} 
                                    className="nav-link"
                                    onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                                    onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                                    to="/student/assessment"
                                >
                                    🎮 Assessment
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link 
                                    style={{ 
                                        color: "#1e40af", 
                                        fontWeight: "500",
                                        transition: "all 0.3s ease",
                                        padding: "8px 16px",
                                        borderRadius: "8px"
                                    }} 
                                    className="nav-link"
                                    onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                                    onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                                    to="/student/practice"
                                >
                                    🎯 Practice
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link 
                                    style={{ 
                                        color: "#1e40af", 
                                        fontWeight: "500",
                                        transition: "all 0.3s ease",
                                        padding: "8px 16px",
                                        borderRadius: "8px"
                                    }} 
                                    className="nav-link"
                                    onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                                    onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                                    to="/student/history"
                                >
                                    📈 History
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link 
                                    style={{ 
                                        color: "#1e40af", 
                                        fontWeight: "500",
                                        transition: "all 0.3s ease",
                                        padding: "8px 16px",
                                        borderRadius: "8px"
                                    }} 
                                    className="nav-link"
                                    onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                                    onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                                    to="/student/leaderboard"
                                >
                                    🏆 Leaderboard
                                </Link>
                            </li>
                        </>
                    )}
                    <li className="nav-item">
                        <Link 
                            style={{ 
                                color: "#1e40af", 
                                fontWeight: "500",
                                transition: "all 0.3s ease",
                                padding: "8px 16px",
                                borderRadius: "8px"
                            }} 
                            className="nav-link"
                            onMouseOver={(e) => e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)"}
                            onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
                            to={isTeacher ? "/teacher" : "/student"}
                        >
                            👤 Profile
                        </Link>
                    </li>
                </ul>
                <div className="d-flex align-items-center gap-3">
                    <span style={{ color: "#1e40af", fontSize: "0.9rem", fontWeight: "600" }}>
                        {user?.username}
                    </span>
                    <span 
                        className="badge" 
                        style={{ 
                            background: isTeacher 
                                ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
                                : "linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)",
                            color: "#ffffff", 
                            fontSize: "0.85rem",
                            padding: "6px 12px",
                            borderRadius: "8px",
                            fontWeight: "600",
                            boxShadow: "0 2px 8px rgba(59, 130, 246, 0.3)"
                        }}
                    >
                        {isTeacher ? "👩‍🏫 Teacher" : "👨‍🎓 Student"}
                    </span>
                    <button 
                        onClick={handleLogout} 
                        className="btn btn-sm"
                        style={{ 
                            backgroundColor: "#ef4444",
                            color: "#ffffff",
                            border: "none",
                            padding: "8px 20px",
                            borderRadius: "8px",
                            fontWeight: "600",
                            transition: "all 0.3s ease",
                            boxShadow: "0 2px 8px rgba(239, 68, 68, 0.3)"
                        }}
                        onMouseOver={(e) => {
                            e.target.style.backgroundColor = "#dc2626";
                            e.target.style.transform = "translateY(-1px)";
                        }}
                        onMouseOut={(e) => {
                            e.target.style.backgroundColor = "#ef4444";
                            e.target.style.transform = "translateY(0)";
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}
