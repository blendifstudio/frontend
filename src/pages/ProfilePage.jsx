import React, { useState, useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import ProfileEditor from "../components/ProfileEditor";
import AIFeedbackCard from "../components/AIFeedbackCard";
import { API_BASE } from "../config";

export default function ProfilePage({ user }) {
  const [games, setGames] = useState([]);
  const [topicAnalytics, setTopicAnalytics] = useState([]); // 👈 NEW
  const [deficiencies, setDeficiencies] = useState([]); // 👈 NEW: deficiency data
  const [mistakePatterns, setMistakePatterns] = useState({ patterns: [], summary: {} }); // 👈 NEW: mistake patterns
  const [riskData, setRiskData] = useState(null); // 👈 NEW: risk score data
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch user-specific game history from backend
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/game/history`, {
          credentials: "include" // send session cookie with request
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setGames(data.games);
        } else {
          console.error("Failed to fetch game history", data.error || data.message);
        }
      } catch (err) {
        console.error("Error fetching history:", err);
      } finally {
        setLoading(false);
      }
    };

    // 👇 NEW: Fetch topic analytics
    const fetchTopicAnalytics = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/analytics/topics`, {
          credentials: "include"
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setTopicAnalytics(data.analytics);
        }
      } catch (err) {
        console.error("Error fetching analytics:", err);
      }
    };

    // 👇 NEW: Fetch deficiency analysis
    const fetchDeficiencies = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/analytics/deficiencies`, {
          credentials: "include"
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setDeficiencies(data.deficiencies || []);
        }
      } catch (err) {
        console.error("Error fetching deficiencies:", err);
      }
    };

    // 👇 NEW: Fetch mistake patterns
    const fetchMistakePatterns = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/analytics/mistake-patterns`, {
          credentials: "include"
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setMistakePatterns({ patterns: data.patterns || [], summary: data.summary || {} });
        }
      } catch (err) {
        console.error("Error fetching mistake patterns:", err);
      }
    };

    // 👇 NEW: Fetch risk score
    const fetchRiskScore = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/analytics/risk-score`, {
          credentials: "include"
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setRiskData(data.riskData);
        }
      } catch (err) {
        console.error("Error fetching risk score:", err);
      }
    };

    fetchHistory();
    fetchTopicAnalytics();
    fetchDeficiencies(); // 👈 NEW
    fetchMistakePatterns(); // 👈 NEW
    fetchRiskScore(); // 👈 NEW
  }, []);

  // Prepare data for chart: flatten all difficulties' games with index as game number
  const allScores = games.map((game, idx) => ({
    game: idx + 1,
    score: game.score,
    difficulty: game.difficulty
  }));

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)", color: "#1e293b", padding: "30px" }}>
        <div className="container">
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
            <div className="text-center">
              <div className="spinner-border" style={{ color: "#3b82f6", width: "3rem", height: "3rem" }} role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3" style={{ color: "#64748b", fontSize: "1.1rem" }}>Loading your performance...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)", color: "#1e293b", padding: "30px" }}>
      <div className="container">
        <div className="mb-4">
          <h2 className="fw-bold mb-2" style={{ 
            background: user?.role === "teacher" 
              ? "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)"
              : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            fontSize: "2.5rem"
          }}>{user?.role === "teacher" ? "Teacher Profile" : "Student Profile"}</h2>
          <p style={{ color: "#64748b", fontSize: "1rem" }}>
            {user?.role === "teacher" 
              ? "Manage your professional profile and teaching credentials" 
              : "Track your learning progress and performance metrics"}
          </p>
        </div>
        
        <div className="card p-4 mb-4" style={{ 
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          border: "2px solid #3b82f6",
          borderRadius: "16px", 
          maxWidth: "600px",
          boxShadow: "0 8px 32px rgba(59, 130, 246, 0.15)"
        }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="mb-1" style={{ color: "#1e293b", fontSize: "1.3rem", fontWeight: "700" }}>{user?.username}</h5>
              <p className="mb-0" style={{ color: "#64748b", fontSize: "0.9rem" }}>{user?.email}</p>
            </div>
            <span className="badge" style={{ 
              background: user?.role === "teacher" 
                ? "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)" 
                : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              color: "#fff",
              fontSize: "0.9rem",
              padding: "8px 16px",
              borderRadius: "10px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.2)"
            }}>
              {user?.role === "teacher" ? "👩‍🏫 Teacher" : "👨‍🎓 Student"}
            </span>
          </div>
        </div>

        {/* Profile Editor Component */}
        <ProfileEditor user={user} />

        {/* Teacher-specific message */}
        {user?.role === "teacher" && (
          <div className="card p-4 mb-4" style={{ 
            background: "rgba(139, 92, 246, 0.1)",
            border: "2px solid #8b5cf6",
            borderRadius: "16px"
          }}>
            <div className="d-flex align-items-center">
              <div style={{ fontSize: "2.5rem", marginRight: "1rem" }}>📊</div>
              <div>
                <h5 className="fw-bold mb-1" style={{ color: "#1e40af" }}>View Student Analytics</h5>
                <p className="mb-0" style={{ color: "#64748b", fontSize: "0.95rem" }}>
                  To view student performance analytics, deficiency reports, and class statistics, 
                  visit the <a href="/teacher/dashboard" style={{ color: "#3b82f6", fontWeight: "600", textDecoration: "none" }}>Teacher Dashboard</a>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Student-specific analytics below */}
        {user?.role === "student" && (
          <>
            {/* AI Tutor Feedback */}
            <AIFeedbackCard />

            {/* 👇 Risk Score Indicator */}
            {riskData && (
              <div 
                className="card p-4 mb-4 glass-card" 
                style={{ 
                  background: "#ffffff",
                  backdropFilter: "blur(10px)",
                  border: `2px solid ${riskData.riskColor}`, 
                  borderRadius: "20px",
                  maxWidth: "600px",
                  boxShadow: `0 4px 16px rgba(0, 0, 0, 0.08), 0 0 12px ${riskData.riskColor}30`
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="fw-bold mb-1" style={{ color: "#1e293b", fontSize: "1.4rem" }}>🎯 Learning Risk Assessment</h5>
                    <div style={{ fontSize: "0.9rem", color: "#64748b" }}>AI-powered performance prediction</div>
                  </div>
                  <div style={{ fontSize: "2.5rem" }}>{riskData.riskIcon}</div>
                </div>

                <div className="d-flex align-items-center mb-3">
                  <div style={{ flex: 1 }}>
                    <div className="progress" style={{ height: "30px", backgroundColor: "#e2e8f0", borderRadius: "8px" }}>
                      <div 
                        className="progress-bar" 
                        style={{ 
                          width: `${riskData.riskScore}%`, 
                          backgroundColor: riskData.riskColor,
                          fontSize: "0.9rem",
                          fontWeight: "bold"
                        }}
                      >
                        {riskData.riskScore}%
                      </div>
                    </div>
                  </div>
                  <div 
                    className="badge ms-3" 
                    style={{ 
                      backgroundColor: riskData.riskColor, 
                      color: "#fff",
                      fontSize: "1rem",
                      padding: "0.5rem 1rem"
                    }}
                  >
                    {riskData.riskLevel} Risk
                  </div>
                </div>

                {/* Risk Factors Breakdown */}
                <div className="row g-2">
                  <div className="col-6">
                    <div className="card p-2" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>📊 Accuracy</div>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{riskData.factors.accuracy.score}%</div>
                        <span 
                          className="badge" 
                          style={{ 
                            backgroundColor: riskData.factors.accuracy.status === "Good" ? "rgba(16,185,129,0.15)" : riskData.factors.accuracy.status === "Fair" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                            color: riskData.factors.accuracy.status === "Good" ? "#047857" : riskData.factors.accuracy.status === "Fair" ? "#b45309" : "#dc2626",
                            fontSize: "0.65rem"
                          }}
                        >
                          {riskData.factors.accuracy.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="card p-2" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>🧠 Cognitive Load</div>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{riskData.factors.cognitiveLoad.topicsWithHighLoad}/{riskData.factors.cognitiveLoad.topicsAnalyzed}</div>
                        <span 
                          className="badge" 
                          style={{ 
                            backgroundColor: riskData.factors.cognitiveLoad.status === "Good" ? "rgba(16,185,129,0.15)" : riskData.factors.cognitiveLoad.status === "Fair" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                            color: riskData.factors.cognitiveLoad.status === "Good" ? "#047857" : riskData.factors.cognitiveLoad.status === "Fair" ? "#b45309" : "#dc2626",
                            fontSize: "0.65rem"
                          }}
                        >
                          {riskData.factors.cognitiveLoad.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="card p-2" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>⚠️ Deficiencies</div>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{riskData.factors.deficiencies.count}</div>
                        <span 
                          className="badge" 
                          style={{ 
                            backgroundColor: riskData.factors.deficiencies.status === "Good" ? "rgba(16,185,129,0.15)" : riskData.factors.deficiencies.status === "Fair" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                            color: riskData.factors.deficiencies.status === "Good" ? "#047857" : riskData.factors.deficiencies.status === "Fair" ? "#b45309" : "#dc2626",
                            fontSize: "0.65rem"
                          }}
                        >
                          {riskData.factors.deficiencies.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="card p-2" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>🎮 Engagement</div>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{riskData.factors.engagement.gamesPlayed} games</div>
                        <span 
                          className="badge" 
                          style={{ 
                            backgroundColor: riskData.factors.engagement.status === "Good" ? "rgba(16,185,129,0.15)" : riskData.factors.engagement.status === "Fair" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                            color: riskData.factors.engagement.status === "Good" ? "#047857" : riskData.factors.engagement.status === "Fair" ? "#b45309" : "#dc2626",
                            fontSize: "0.65rem"
                          }}
                        >
                          {riskData.factors.engagement.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                {riskData.riskLevel === "High" && (
                  <div className="alert-danger-light p-3 mt-3 mb-0">
                    <div style={{ fontSize: "0.85rem" }}>
                      <strong>🚨 Action Required:</strong> Your performance indicators suggest you need immediate support. Focus on weak topics and practice regularly.
                    </div>
                  </div>
                )}
                {riskData.riskLevel === "Medium" && (
                  <div className="alert-warning-light p-3 mt-3 mb-0">
                    <div style={{ fontSize: "0.85rem" }}>
                      <strong>⚠️ Room for Improvement:</strong> Keep practicing to strengthen your foundation and improve your performance.
                    </div>
                  </div>
                )}
                {riskData.riskLevel === "Low" && (
                  <div className="alert-success-light p-3 mt-3 mb-0">
                    <div style={{ fontSize: "0.85rem" }}>
                      <strong>✅ Excellent Progress:</strong> You&apos;re performing well! Keep up the great work and maintain consistency.
                    </div>
                  </div>
                )}
              </div>
            )}

            <hr />
            <h4>Your Performance</h4>
            
            {/* Learning Deficiency Warnings */}
            {deficiencies.length > 0 && (
              <div className="alert-danger-light p-4 mb-4">
                <h5 className="fw-bold mb-3" style={{ color: "#dc2626" }}>
                  ⚠️ Learning Deficiencies Detected
                </h5>
                {deficiencies.map(def => (
                  <div key={def.topic} className="card p-3 mb-3" style={{ backgroundColor: "#ffffff", border: "2px solid #ef4444", borderRadius: "10px" }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="fw-bold text-capitalize mb-2" style={{ color: "#dc2626" }}>
                          {def.message}
                        </h6>
                        <div style={{ fontSize: "0.9rem", color: "#475569" }}>
                          <div className="mb-1">
                            <strong>Accuracy:</strong> {def.accuracy}%
                            <span className="ms-2 badge" style={{ backgroundColor: "rgba(239,68,68,0.15)", color: "#dc2626" }}>
                              {def.correct} correct, {def.wrong} wrong
                            </span>
                          </div>
                          <div className="mb-1">
                            <strong>Avg Time:</strong> {def.avgTime}s
                            <span className="ms-2" style={{ color: "#b45309" }}>
                              (Overall avg: {def.overallAvgTime}s)
                            </span>
                          </div>
                          <div className="mb-1">
                            <strong>Risk Level:</strong>
                            <span className={`badge ms-2`} style={{
                              backgroundColor: def.riskLevel === "High" ? "rgba(239,68,68,0.15)" : def.riskLevel === "Medium" ? "rgba(245,158,11,0.15)" : "rgba(16,185,129,0.15)",
                              color: def.riskLevel === "High" ? "#dc2626" : def.riskLevel === "Medium" ? "#b45309" : "#047857"
                            }}>
                              {def.riskLevel} Risk
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-center">
                        <div style={{ fontSize: "2rem", color: "#ef4444" }}>🎯</div>
                        <div className="badge mt-2" style={{ backgroundColor: "#ef4444", color: "#fff", fontSize: "0.9rem" }}>
                          {def.confidence}% Confidence
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <p className="mb-0 mt-3" style={{ color: "#475569", fontSize: "0.9rem" }}>
                  💡 <strong>Recommendation:</strong> Focus on practicing these weak topics. Check the Performance by Topic section below for detailed metrics.
                </p>
              </div>
            )}

            {allScores.length === 0 ? (
              <p>No games played yet.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={allScores}>
                    <CartesianGrid stroke="#e2e8f0" />
                    <XAxis dataKey="game" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", color: "#1e293b" }} />
                    <Line type="monotone" dataKey="score" stroke="#8b5cf6" />
                  </LineChart>
                </ResponsiveContainer>

                {/* 👇 NEW: Topic Analytics Display with Cognitive Load Detection */}
                {topicAnalytics.length > 0 && (
                  <div className="mt-4">
                  <h4 className="mb-3">Performance by Topic</h4>
                  <div className="row g-3">
                  {topicAnalytics.map(topic => {
                    // Determine performance level and color
                    let performance = "Strong";
                    let color = "#10b981"; // green
                    
                    if (topic.questionsAttempted === 0) {
                      performance = "No data";
                      color = "#6b7280"; // gray
                    } else if (topic.avgTime > 8) {
                      performance = "Needs Practice";
                      color = "#ef4444"; // red
                    } else if (topic.avgTime > 5) {
                      performance = "Developing";
                      color = "#f59e0b"; // orange
                    }

                    // Topic icons
                    const topicIcons = {
                      addition: "➕",
                      subtraction: "➖",
                      multiplication: "✖️",
                      division: "➗"
                    };

                    return (
                      <div key={topic.topic} className="col-md-6 col-lg-3">
                        <div 
                          className="card p-3 text-center" 
                          style={{ 
                            backgroundColor: "#ffffff", 
                            border: `2px solid ${color}`, 
                            borderRadius: "12px" 
                          }}
                        >
                          <div style={{ fontSize: "2rem" }}>{topicIcons[topic.topic]}</div>
                          <h6 className="fw-bold text-capitalize mt-2" style={{ color: "#1e293b" }}>
                            {topic.topic}
                          </h6>
                          <div className="mt-2">
                            <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                              Your Time: <strong style={{ color }}>{topic.avgTime}s</strong>
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                              Class Avg: <strong>{topic.classAvgTime}s</strong>
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                              Questions: <strong>{topic.questionsAttempted}</strong>
                            </div>
                            <div 
                              className="badge mt-2" 
                              style={{ backgroundColor: color, color: "#fff", fontSize: "0.75rem" }}
                            >
                              {performance}
                            </div>
                            
                            {/* Cognitive Load Warning */}
                            {topic.hasHighCognitiveLoad && (
                              <div className="mt-3 p-2" style={{ backgroundColor: "rgba(239,68,68,0.08)", borderRadius: "8px", border: "1px solid #ef4444" }}>
                                <div style={{ fontSize: "1.2rem" }}>⚠️</div>
                                <div style={{ fontSize: "0.75rem", color: "#dc2626", fontWeight: "bold" }}>
                                  {topic.cognitiveLoadLevel} Cognitive Load
                                </div>
                                <div style={{ fontSize: "0.7rem", color: "#b91c1c" }}>
                                  {topic.percentSlower}% slower than peers
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
              </>
            )}

            {/* 👇 NEW: Mistake Patterns Section */}
            {mistakePatterns.summary.totalMistakes > 0 && (
              <div className="mt-5">
                <h4 className="mb-3">Mistake Pattern Analysis</h4>
                
                {/* Summary Card */}
                <div className="card p-3 mb-4" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px" }}>
                  <div className="row g-3">
                    <div className="col-md-3 col-6">
                      <div className="text-center">
                        <div style={{ fontSize: "1.5rem", color: "#ef4444" }}>📊</div>
                        <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Total Mistakes</div>
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{mistakePatterns.summary.totalMistakes}</div>
                          </div>
                          </div>
                          <div className="col-md-3 col-6">
                          <div className="text-center">
                          <div style={{ fontSize: "1.5rem", color: "#f59e0b" }}>🔄</div>
                          <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Repeated Errors</div>
                          <div className="fw-bold" style={{ color: "#1e293b" }}>{mistakePatterns.summary.repeatedMistakes || 0}</div>
                          </div>
                          </div>
                          <div className="col-md-3 col-6">
                          <div className="text-center">
                          <div style={{ fontSize: "1.5rem", color: "#8b5cf6" }}>🎯</div>
                          <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Unique Questions</div>
                          <div className="fw-bold" style={{ color: "#1e293b" }}>{mistakePatterns.summary.uniqueQuestionsWrong || 0}</div>
                          </div>
                          </div>
                          <div className="col-md-3 col-6">
                          <div className="text-center">
                          <div style={{ fontSize: "1.5rem", color: "#ec4899" }}>⚠️</div>
                          <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Pattern Types</div>
                          <div className="fw-bold" style={{ color: "#1e293b" }}>
                          {[...new Set(mistakePatterns.patterns.map(p => p.type))].length}
                          </div>
                          </div>
                          </div>
                          </div>
                          </div>

                          {/* Pattern Cards */}
                          {mistakePatterns.patterns.length > 0 && (
                          <div className="row g-3">
                          {mistakePatterns.patterns.slice(0, 6).map((pattern, idx) => {
                          // Color coding by severity
                          let bgColor, borderColor, icon;
                          switch (pattern.severity) {
                          case "High":
                          bgColor = "rgba(239,68,68,0.08)";
                          borderColor = "#ef4444";
                          icon = "🔴";
                          break;
                          case "Medium":
                          bgColor = "rgba(245,158,11,0.08)";
                          borderColor = "#f59e0b";
                          icon = "🟡";
                          break;
                          case "Low":
                          bgColor = "rgba(59,130,246,0.08)";
                          borderColor = "#3b82f6";
                          icon = "🔵";
                          break;
                          default:
                          bgColor = "#f8fafc";
                          borderColor = "#e2e8f0";
                          icon = "⚪";
                          }

                          // Pattern type icons and labels
                          let patternIcon, patternLabel;
                          switch (pattern.type) {
                          case "operation_confusion":
                          patternIcon = "🔀";
                          patternLabel = "Operation Confusion";
                          break;
                          case "repeated_mistake":
                          patternIcon = "🔄";
                          patternLabel = "Repeated Error";
                          break;
                          case "digit_reversal":
                          patternIcon = "🔃";
                          patternLabel = "Digit Reversal";
                          break;
                          case "calculation_error":
                          patternIcon = "🧮";
                          patternLabel = "Calculation Error";
                          break;
                          default:
                          patternIcon = "⚠️";
                          patternLabel = "Unknown Pattern";
                          }

                          return (
                          <div key={idx} className="col-md-6">
                          <div 
                            className="card p-3" 
                            style={{ 
                              backgroundColor: bgColor, 
                              border: `2px solid ${borderColor}`, 
                              borderRadius: "12px",
                              height: "100%"
                            }}
                          >
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <div style={{ fontSize: "1.2rem" }}>{patternIcon}</div>
                                <h6 className="fw-bold mb-1" style={{ color: "#1e293b", fontSize: "0.9rem" }}>
                                  {patternLabel}
                                </h6>
                              </div>
                              <span 
                                className="badge" 
                                style={{ 
                                  backgroundColor: borderColor, 
                                  color: "#fff",
                                  fontSize: "0.7rem"
                                }}
                              >
                                {icon} {pattern.severity}
                              </span>
                            </div>
                            
                            <div style={{ fontSize: "0.85rem", color: "#475569", marginBottom: "0.75rem" }}>
                              {pattern.description}
                            </div>
                            
                            <div style={{ fontSize: "0.8rem", color: "#64748b", backgroundColor: "#f8fafc", padding: "0.5rem", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                              <div><strong>Question:</strong> {pattern.question}</div>
                              {pattern.type !== "repeated_mistake" && (
                                <>
                                  <div><strong>Your Answer:</strong> {pattern.studentAnswer}</div>
                                  <div><strong>Correct Answer:</strong> {pattern.correctAnswer}</div>
                                </>
                              )}
                              {pattern.type === "repeated_mistake" && (
                                <div><strong>Wrong {pattern.timesWrong} times</strong></div>
                              )}
                            </div>
                          </div>
                          </div>
                          );
                          })}
                          </div>
                )}

                {/* Insights and Recommendations */}
                {mistakePatterns.summary.operationConfusion && (
                  <div className="alert-danger-light p-3 mt-4">
                    <h6 className="fw-bold mb-2">
                      🎯 Key Insight: Operation Confusion Detected
                    </h6>
                    <div style={{ fontSize: "0.9rem" }}>
                      You&apos;re sometimes using the wrong operation. Pay close attention to the operation symbol (+ - × ÷) before answering.
                    </div>
                  </div>
                )}

                {mistakePatterns.summary.repeatedMistakes > 0 && (
                  <div className="alert-warning-light p-3 mt-3">
                    <h6 className="fw-bold mb-2">
                      💡 Practice Recommendation
                    </h6>
                    <div style={{ fontSize: "0.9rem" }}>
                      You&apos;ve made {mistakePatterns.summary.repeatedMistakes} repeated mistake(s). Focus on reviewing these specific questions to master them.
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
