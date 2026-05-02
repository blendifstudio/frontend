import React, { useEffect, useState } from "react";
import { API_BASE } from "../config";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/game/leaderboard`, {
          credentials: "include"
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setLeaderboard(data.leaderboard);
        }
      } catch (err) {
        console.error("Error loading leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) {
    return <div className="container mt-4" style={{ color: "#64748b" }}>Loading leaderboard...</div>;
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <h2 className="fw-bold mb-4" style={{ color: "#1e293b" }}>🏆 Leaderboard</h2>
        <div className="page-card p-3 table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                <th style={{ color: "#475569", fontWeight: 600 }}>Rank</th>
                <th style={{ color: "#475569", fontWeight: 600 }}>Username</th>
                <th style={{ color: "#475569", fontWeight: 600 }}>Easy</th>
                <th style={{ color: "#475569", fontWeight: 600 }}>Medium</th>
                <th style={{ color: "#475569", fontWeight: 600 }}>Hard</th>
                <th style={{ color: "#475569", fontWeight: 600 }}>Total Score</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.length === 0 ? (
                <tr><td colSpan="6" className="text-center" style={{ color: "#94a3b8", padding: "2rem" }}>No data available</td></tr>
              ) : (
                leaderboard.map((player, index) => (
                  <tr key={player.username} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ color: index === 0 ? "#f59e0b" : index === 1 ? "#94a3b8" : index === 2 ? "#b45309" : "#475569", fontWeight: index < 3 ? 700 : 400 }}>
                      {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : index + 1}
                    </td>
                    <td style={{ color: "#1e293b", fontWeight: 600 }}>{player.username}</td>
                    <td style={{ color: "#10b981" }}>{player.easyScore}</td>
                    <td style={{ color: "#f59e0b" }}>{player.mediumScore}</td>
                    <td style={{ color: "#ef4444" }}>{player.hardScore}</td>
                    <td style={{ color: "#3b82f6", fontWeight: 700 }}>{player.totalScore}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
