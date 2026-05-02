import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { API_BASE } from "./config";
import Navbar from "./components/NavBar";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import GamePage from "./pages/GamePage";
import HistoryPage from "./pages/HistoryPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import TeacherDashboard from "./pages/TeacherDashboard"; // 👈 NEW
import PracticePage from "./pages/PracticePage"; // 👈 PHASE 9: Practice Mode

export default function App() {
  const [user, setUser] = useState(null); // retrieved from backend after login
  const [loading, setLoading] = useState(true); // loading state for initial auth check

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/profile`, {
          credentials: "include"
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data); // { username, email, role }
        }
      } catch (err) {
        console.log("Not authenticated");
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#121217", color: "#cbd5e1", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner-border" role="status" style={{ color: "#8b5cf6" }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {/* Show navbar only when logged in */}
      {user && <Navbar setUser={setUser} user={user} />}
      <Routes>
        <Route
          path="/"
          element={
            user ? (
              user.role === "teacher" ? <Navigate to="/teacher/dashboard" /> : <Navigate to="/student/assessment" />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/signup" element={<SignupPage setUser={setUser} />} />

        {/* ── Student Routes ── */}
        <Route
          path="/student"
          element={user && user.role === "student" ? <ProfilePage user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/student/assessment"
          element={user && user.role === "student" ? <GamePage /> : <Navigate to="/login" />}
        />
        <Route
          path="/student/practice"
          element={user && user.role === "student" ? <PracticePage /> : <Navigate to="/login" />}
        />
        <Route
          path="/student/history"
          element={user && user.role === "student" ? <HistoryPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/student/leaderboard"
          element={user && user.role === "student" ? <LeaderboardPage /> : <Navigate to="/login" />}
        />

        {/* ── Teacher Routes ── */}
        <Route
          path="/teacher"
          element={user && user.role === "teacher" ? <ProfilePage user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/teacher/dashboard"
          element={user && user.role === "teacher" ? <TeacherDashboard user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/teacher/leaderboard"
          element={user && user.role === "teacher" ? <LeaderboardPage /> : <Navigate to="/login" />}
        />

        {/* Legacy redirects – keep old URLs working */}
        <Route path="/game" element={<Navigate to="/student/assessment" />} />
        <Route path="/profile" element={user ? (user.role === "teacher" ? <Navigate to="/teacher" /> : <Navigate to="/student" />) : <Navigate to="/login" />} />
        <Route path="/dashboard" element={<Navigate to="/teacher/dashboard" />} />
        <Route path="/history" element={<Navigate to="/student/history" />} />
        <Route path="/practice" element={<Navigate to="/student/practice" />} />
        <Route path="/leaderboard" element={user ? (user.role === "teacher" ? <Navigate to="/teacher/leaderboard" /> : <Navigate to="/student/leaderboard" />) : <Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}
