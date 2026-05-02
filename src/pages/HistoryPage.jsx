import React, { useState, useEffect } from "react";
import { API_BASE } from "../config";

export default function HistoryPage() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch the history for the logged-in user from the backend
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/game/history`, {
          method: "GET",
          credentials: "include" // ✅ required for Passport sessions
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setGames(data.games);
        } else {
          console.error("Failed to fetch game history:", data.error || data.message);
        }
      } catch (err) {
        console.error("Error fetching history:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <p style={{ color: "#64748b" }}>Loading game history...</p>
        </div>
      </div>
    );
  }

  if (!games || games.length === 0) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <h2 className="fw-bold" style={{ color: "#1e293b" }}>Game History</h2>
          <p style={{ color: "#64748b" }}>No game data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <h2 className="fw-bold mb-4" style={{ color: "#1e293b" }}>Game History</h2>

        {/* Group by difficulty */}
        {["easy", "medium", "hard"].map(diff => {
          const diffGames = games.filter(g => g.difficulty === diff);
          if (diffGames.length === 0) return null;
          return (
            <div key={diff} className="mb-4">
              <h4 className="fw-semibold mb-2" style={{ color: "#8b5cf6" }}>{diff.toUpperCase()}</h4>
              {diffGames.map((game, idx) => (
                <div key={idx} className="inner-card p-3 mb-2">
                  <p className="mb-1 fw-bold" style={{ color: "#1e293b" }}>
                    Game {idx + 1} — Score: {game.score}
                  </p>
                  {game.timeline.map((entry, i) => (
                    <div key={i} className="d-flex justify-content-between small" style={{ color: "#475569" }}>
                      <span>+{entry.timeslot}s</span>
                      <span>{entry.question} = {entry.answer}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
