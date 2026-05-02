import React, { useState, useEffect } from "react";
import { API_BASE } from "../config";

export default function AIFeedbackCard({ studentId = null }) {
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [ollamaLive, setOllamaLive] = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    const url = studentId
      ? `${API_BASE}/api/ai/student/${studentId}/feedback`
      : `${API_BASE}/api/ai/feedback`;

    fetch(url, { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setFeedback(data.feedback);
          setOllamaLive(!data.rulesBased);
        } else {
          setError(data.error || "Failed to load feedback");
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) {
    return (
      <div className="card p-4 mb-4" style={{
        background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(99,102,241,0.08) 100%)",
        border: "2px solid #8b5cf6",
        borderRadius: "16px"
      }}>
        <div className="d-flex align-items-center gap-3">
          <div className="spinner-border spinner-border-sm" style={{ color: "#8b5cf6" }} role="status" />
          <span style={{ color: "#64748b", fontSize: "0.95rem" }}>
            🤖 Generating AI feedback{ollamaLive ? " via Ollama" : ""}…
          </span>
        </div>
      </div>
    );
  }

  if (error || !feedback) return null;

  return (
    <div className="card p-4 mb-4" style={{
      background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(99,102,241,0.06) 100%)",
      border: "2px solid #8b5cf6",
      borderRadius: "16px",
      boxShadow: "0 4px 20px rgba(139,92,246,0.15)"
    }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex align-items-center gap-2">
          <span style={{ fontSize: "1.6rem" }}>🤖</span>
          <div>
            <h5 className="fw-bold mb-0" style={{ color: "#6d28d9", fontSize: "1.1rem" }}>
              AI Tutor Feedback
            </h5>
            <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
              {ollamaLive ? "✨ Powered by Ollama (gemma3)" : "📊 Rule-based analysis"}
            </span>
          </div>
        </div>
        <span className="badge" style={{
          background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
          color: "#fff",
          fontSize: "0.75rem",
          padding: "5px 10px",
          borderRadius: "8px"
        }}>
          AI Analysis
        </span>
      </div>

      {/* Insight */}
      <div className="p-3 mb-3 rounded" style={{
        background: "rgba(59,130,246,0.08)",
        border: "1px solid rgba(59,130,246,0.25)"
      }}>
        <div className="d-flex gap-2">
          <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>💡</span>
          <div>
            <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#3b82f6", marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Learning Insight
            </div>
            <div style={{ color: "#1e293b", fontSize: "0.95rem", lineHeight: "1.5" }}>
              {feedback.insight}
            </div>
          </div>
        </div>
      </div>

      {/* Practice */}
      <div className="p-3 mb-3 rounded" style={{
        background: "rgba(16,185,129,0.08)",
        border: "1px solid rgba(16,185,129,0.25)"
      }}>
        <div className="d-flex gap-2">
          <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>🎯</span>
          <div>
            <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#059669", marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Recommended Practice
            </div>
            <div style={{ color: "#1e293b", fontSize: "0.95rem", lineHeight: "1.5" }}>
              {feedback.practice}
            </div>
          </div>
        </div>
      </div>

      {/* Encouragement */}
      <div className="p-3 rounded" style={{
        background: "rgba(245,158,11,0.08)",
        border: "1px solid rgba(245,158,11,0.25)"
      }}>
        <div className="d-flex gap-2">
          <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>⭐</span>
          <div>
            <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#d97706", marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Encouragement
            </div>
            <div style={{ color: "#1e293b", fontSize: "0.95rem", lineHeight: "1.5", fontStyle: "italic" }}>
              {feedback.encouragement}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
