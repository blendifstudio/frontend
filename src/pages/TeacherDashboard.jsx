import React, { useState, useEffect } from "react";
import ProfileEditor from "../components/ProfileEditor";
import AIFeedbackCard from "../components/AIFeedbackCard";
import { API_BASE } from "../config";

export default function TeacherDashboard({ user }) {
  const [students, setStudents] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDeficiencies, setStudentDeficiencies] = useState([]);
  const [studentCognitiveLoad, setStudentCognitiveLoad] = useState([]);
  const [studentMistakePatterns, setStudentMistakePatterns] = useState({ patterns: [], summary: {} });
  const [studentRiskData, setStudentRiskData] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createName, setCreateName] = useState("");
  const [createError, setCreateError] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [newCredentials, setNewCredentials] = useState(null); // { username, pin }
  const [resetPinLoading, setResetPinLoading] = useState(null); // studentId being reset

  useEffect(() => {
    fetchStudents();
    fetchClassStats();
    fetchHeatmap(); // 👈 NEW
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/teacher/students`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudents(data.students);
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClassStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/teacher/analytics/class`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setClassStats(data.classStats);
      }
    } catch (err) {
      console.error("Error fetching class stats:", err);
    }
  };

  // 👇 NEW: Fetch heatmap data
  const fetchHeatmap = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/teacher/analytics/heatmap`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setHeatmapData(data.heatmap);
      }
    } catch (err) {
      console.error("Error fetching heatmap:", err);
    }
  };

  const fetchStudentDeficiencies = async (studentId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/teacher/students/${studentId}/deficiencies`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setStudentDeficiencies(data.deficiencies);
      }
    } catch (err) {
      console.error("Error fetching student deficiencies:", err);
    }
  };

  // 👇 NEW: Fetch cognitive load data for selected student
  const fetchStudentCognitiveLoad = async (studentId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/teacher/students/${studentId}/cognitive-load`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setStudentCognitiveLoad(data.cognitiveLoad);
      }
    } catch (err) {
      console.error("Error fetching cognitive load:", err);
    }
  };

  // 👇 NEW: Fetch mistake patterns for selected student
  const fetchStudentMistakePatterns = async (studentId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/teacher/students/${studentId}/mistake-patterns`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setStudentMistakePatterns({ patterns: data.patterns || [], summary: data.summary || {} });
      }
    } catch (err) {
      console.error("Error fetching mistake patterns:", err);
    }
  };

  // 👇 NEW: Fetch risk score for selected student
  const fetchStudentRiskScore = async (studentId) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/teacher/students/${studentId}/risk-score`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setStudentRiskData(data.riskData);
      }
    } catch (err) {
      console.error("Error fetching risk score:", err);
    }
  };

  const handleCreateStudent = async () => {
    if (!createName.trim()) return;
    setCreateError("");
    setCreateLoading(true);
    setNewCredentials(null);
    try {
      const res = await fetch(`${API_BASE}/api/teacher/students/create`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: createName.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCreateName("");
        setNewCredentials(data.credentials);
        await fetchStudents();
      } else {
        setCreateError(data.error || "Failed to create student");
      }
    } catch (err) {
      setCreateError("Network error");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${API_BASE}/api/teacher/students/${studentId}`, {
        method: "DELETE",
        credentials: "include"
      });
      if (res.ok) {
        if (selectedStudent?._id === studentId) setSelectedStudent(null);
        await fetchStudents();
      }
    } catch (err) {
      console.error("Error removing student:", err);
    }
  };

  const handleResetPin = async (student, e) => {
    e.stopPropagation();
    setResetPinLoading(student._id);
    setNewCredentials(null);
    try {
      const res = await fetch(`${API_BASE}/api/teacher/students/${student._id}/reset-pin`, {
        method: "POST",
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewCredentials(data.credentials);
      }
    } catch (err) {
      console.error("Error resetting PIN:", err);
    } finally {
      setResetPinLoading(null);
    }
  };

  const handleStudentClick = async (student) => {
    setSelectedStudent(student);
    await fetchStudentDeficiencies(student._id);
    await fetchStudentCognitiveLoad(student._id); // 👈 NEW: Fetch cognitive load
    await fetchStudentMistakePatterns(student._id); // 👈 NEW: Fetch mistake patterns
    await fetchStudentRiskScore(student._id); // 👈 NEW: Fetch risk score
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)", color: "#1e293b", padding: "30px" }}>
        <div className="container">
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
            <div className="text-center">
              <div className="spinner-border" style={{ color: "#3b82f6", width: "3rem", height: "3rem" }} role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3" style={{ color: "#64748b", fontSize: "1.1rem" }}>Loading dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const weakStudents = students.filter(s => s.hasDeficiencies || parseFloat(s.accuracy) < 70);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)", color: "#1e293b", padding: "30px" }}>
      <div className="container">
        <div className="mb-4">
          <h2 className="fw-bold mb-2" style={{ 
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            fontSize: "2.5rem"
          }}>
            👩‍🏫 Teacher Dashboard
          </h2>
          <p style={{ color: "#64748b", fontSize: "1rem" }}>Monitor student performance and learning analytics</p>
        </div>

        {/* Teacher Personal Info Card */}
        <div className="card p-4 mb-4" style={{ 
          background: "rgba(255, 255, 255, 0.98)",
          border: "1px solid #e5e7eb",
          borderRadius: "16px",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
        }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.6rem",
                flexShrink: 0
              }}>
                👩‍🏫
              </div>
              <div>
                <h5 className="mb-1 fw-bold" style={{ color: "#1e293b", fontSize: "1.2rem" }}>{user?.username}</h5>
                <p className="mb-1" style={{ color: "#64748b", fontSize: "0.9rem" }}>{user?.email}</p>
                <span className="badge" style={{
                  background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
                  color: "#fff",
                  fontSize: "0.8rem",
                  padding: "5px 12px",
                  borderRadius: "8px"
                }}>
                  👩‍🏫 Teacher
                </span>
              </div>
            </div>
            <a href="/teacher" style={{
              textDecoration: "none",
              backgroundColor: "#6366f1",
              color: "#fff",
              padding: "8px 18px",
              borderRadius: "8px",
              fontSize: "0.9rem",
              fontWeight: "500"
            }}>
              ✏️ Edit Profile
            </a>
          </div>
        </div>

        {/* Teacher Profile Editor */}
        <ProfileEditor user={user} />

        {/* Class-Wide Statistics */}
        {classStats && (
          <div className="row g-4 mb-5">
            <div className="col-md-3">
              <div className="card p-4 text-center" style={{ 
                background: "rgba(59, 130, 246, 0.08)",
                border: "2px solid #3b82f6", 
                borderRadius: "16px",
                boxShadow: "0 4px 12px rgba(59, 130, 246, 0.1)"
              }}>
                <div style={{ fontSize: "2.5rem", color: "#3b82f6" }}>👥</div>
                <h3 className="fw-bold mb-0" style={{ color: "#1e293b" }}>{classStats.totalStudents}</h3>
                <small style={{ color: "#64748b" }}>Total Students</small>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card p-4 text-center" style={{ 
                background: "rgba(139, 92, 246, 0.08)",
                border: "2px solid #8b5cf6", 
                borderRadius: "16px",
                boxShadow: "0 4px 12px rgba(139, 92, 246, 0.1)"
              }}>
                <div style={{ fontSize: "2.5rem", color: "#8b5cf6" }}>🎮</div>
                <h3 className="fw-bold mb-0" style={{ color: "#1e293b" }}>{classStats.totalGames}</h3>
                <small style={{ color: "#64748b" }}>Total Assessments</small>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card p-3 text-center" style={{ backgroundColor: "#ffffff", border: "2px solid #ef4444", borderRadius: "12px", boxShadow: "0 2px 8px rgba(239,68,68,0.1)" }}>
                <div style={{ fontSize: "2.5rem", color: "#ef4444" }}>⚠️</div>
                <h3 className="fw-bold mb-0" style={{ color: "#1e293b" }}>{classStats.studentsWithDeficiencies}</h3>
                <small style={{ color: "#64748b" }}>At-Risk Students</small>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card p-3 text-center" style={{ backgroundColor: "#ffffff", border: "2px solid #f59e0b", borderRadius: "12px", boxShadow: "0 2px 8px rgba(245,158,11,0.1)" }}>
                <div style={{ fontSize: "1.5rem", color: "#f59e0b", textTransform: "capitalize" }}>
                  {classStats.weakestTopic === "addition" && "➕"}
                  {classStats.weakestTopic === "subtraction" && "➖"}
                  {classStats.weakestTopic === "multiplication" && "✖️"}
                  {classStats.weakestTopic === "division" && "➗"}
                </div>
                <h6 className="fw-bold mb-0 text-capitalize" style={{ color: "#1e293b" }}>{classStats.weakestTopic}</h6>
                <small style={{ color: "#64748b" }}>Weakest Topic ({classStats.weakestTopicAccuracy}%)</small>
              </div>
            </div>
          </div>
        )}

        {/* At-Risk Students Alert */}
        {weakStudents.length > 0 && (
          <div className="alert-danger-light p-3 mb-4">
            <h5 className="fw-bold mb-2">
              ⚠️ {weakStudents.length} Student{weakStudents.length > 1 ? "s" : ""} Need Attention
            </h5>
            <p className="mb-0" style={{ fontSize: "0.9rem" }}>
              These students show signs of learning deficiencies or low performance. Click on a student below to see detailed analysis.
            </p>
          </div>
        )}

        {/* 👇 NEW: Learning Heatmap */}
        {heatmapData.length > 0 && (
          <div className="card p-4 mb-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}>
            <h5 className="fw-bold mb-3" style={{ color: "#1e293b" }}>
              📊 Learning Performance Heatmap
            </h5>
            <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
              Visual overview of student performance by topic.
              <span className="ms-2">
                <span style={{ color: "#10b981" }}>🟢 Strong</span>
                <span className="ms-2" style={{ color: "#f59e0b" }}>🟡 Medium</span>
                <span className="ms-2" style={{ color: "#ef4444" }}>🔴 Weak</span>
                <span className="ms-2" style={{ color: "#94a3b8" }}>⚪ No Data</span>
              </span>
            </p>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "4px" }}>
                <thead>
                  <tr>
                    <th style={{ 
                      padding: "12px", 
                      textAlign: "left", 
                      backgroundColor: "#f8fafc",
                      color: "#475569",
                      fontWeight: "600",
                      borderRadius: "8px",
                      minWidth: "120px"
                    }}>
                      Student
                    </th>
                    <th style={{ 
                      padding: "12px", 
                      textAlign: "center", 
                      backgroundColor: "#f8fafc",
                      color: "#475569",
                      fontWeight: "600",
                      borderRadius: "8px",
                      minWidth: "100px"
                    }}>
                      ➕ Addition
                    </th>
                    <th style={{ 
                      padding: "12px", 
                      textAlign: "center", 
                      backgroundColor: "#f8fafc",
                      color: "#475569",
                      fontWeight: "600",
                      borderRadius: "8px",
                      minWidth: "110px"
                    }}>
                      ➖ Subtraction
                    </th>
                    <th style={{ 
                      padding: "12px", 
                      textAlign: "center", 
                      backgroundColor: "#f8fafc",
                      color: "#475569",
                      fontWeight: "600",
                      borderRadius: "8px",
                      minWidth: "130px"
                    }}>
                      ✖️ Multiplication
                    </th>
                    <th style={{ 
                      padding: "12px", 
                      textAlign: "center", 
                      backgroundColor: "#f8fafc",
                      color: "#475569",
                      fontWeight: "600",
                      borderRadius: "8px",
                      minWidth: "100px"
                    }}>
                      ➗ Division
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {heatmapData.map((studentData) => {
                    const getCellStyle = (performance) => {
                      let bgColor, textColor, emoji;
                      
                      switch (performance.level) {
                        case "strong":
                          bgColor = "rgba(16,185,129,0.12)"; // light green
                          textColor = "#047857";
                          emoji = "🟢";
                          break;
                        case "medium":
                          bgColor = "rgba(245,158,11,0.12)"; // light orange
                          textColor = "#b45309";
                          emoji = "🟡";
                          break;
                        case "weak":
                          bgColor = "rgba(239,68,68,0.12)"; // light red
                          textColor = "#dc2626";
                          emoji = "🔴";
                          break;
                        default: // no-data
                          bgColor = "#f1f5f9"; // light gray
                          textColor = "#94a3b8";
                          emoji = "⚪";
                      }
                      
                      return {
                        backgroundColor: bgColor,
                        color: textColor,
                        padding: "12px",
                        textAlign: "center",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "0.9rem",
                        cursor: performance.level !== "no-data" ? "pointer" : "default",
                        transition: "transform 0.2s",
                        position: "relative"
                      };
                    };

                    return (
                      <tr key={studentData.studentId}>
                        <td style={{ 
                          padding: "4px 12px", 
                          color: "#1e293b",
                          fontWeight: "500",
                          backgroundColor: "#f8fafc",
                          borderRadius: "8px"
                        }}>
                          {studentData.studentName}
                        </td>
                        {["addition", "subtraction", "multiplication", "division"].map((topic) => {
                          const performance = studentData.topics[topic];
                          const cellStyle = getCellStyle(performance);
                          
                          return (
                            <td 
                              key={topic}
                              style={cellStyle}
                              title={
                                performance.level !== "no-data" 
                                  ? `${performance.accuracy}% (${performance.correct}/${performance.total})`
                                  : "No data yet"
                              }
                              onMouseOver={(e) => {
                                if (performance.level !== "no-data") {
                                  e.currentTarget.style.transform = "scale(1.05)";
                                }
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.transform = "scale(1)";
                              }}
                            >
                              {performance.level !== "no-data" ? (
                                <div>
                                  <div style={{ fontSize: "1.3rem" }}>
                                    {performance.level === "strong" && "🟢"}
                                    {performance.level === "medium" && "🟡"}
                                    {performance.level === "weak" && "🔴"}
                                  </div>
                                  <div style={{ fontSize: "0.75rem", marginTop: "4px" }}>
                                    {performance.accuracy}%
                                  </div>
                                </div>
                              ) : (
                                <div style={{ opacity: 0.5 }}>—</div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Student List */}
        <div className="row">
          <div className="col-lg-7">
            <div className="card p-3 mb-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}>
              <h5 className="fw-bold mb-3" style={{ color: "#1e293b" }}>All Students</h5>

              {/* Create student row */}
              <div className="d-flex gap-2 mb-2">
                <input
                  type="text"
                  value={createName}
                  onChange={(e) => { setCreateName(e.target.value); setCreateError(""); setNewCredentials(null); }}
                  onKeyDown={(e) => e.key === "Enter" && handleCreateStudent()}
                  placeholder="Student name (e.g. Ravi Kumar)"
                  style={{
                    flex: 1,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    color: "#1e293b",
                    padding: "8px 12px",
                    fontSize: "0.9rem",
                    outline: "none"
                  }}
                />
                <button
                  onClick={handleCreateStudent}
                  disabled={createLoading || !createName.trim()}
                  style={{
                    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 16px",
                    fontSize: "0.9rem",
                    cursor: createLoading || !createName.trim() ? "not-allowed" : "pointer",
                    opacity: createLoading || !createName.trim() ? 0.6 : 1,
                    whiteSpace: "nowrap"
                  }}
                >
                  {createLoading ? "Creating…" : "➕ Create"}
                </button>
              </div>
              {createError && (
                <div style={{ color: "#dc2626", fontSize: "0.82rem", marginBottom: "0.5rem" }}>
                  ⚠️ {createError}
                </div>
              )}
              {/* One-time credential card */}
              {newCredentials && (
                <div className="mb-3 p-3" style={{
                  background: "rgba(16,185,129,0.08)",
                  border: "2px solid #10b981",
                  borderRadius: "10px"
                }}>
                  <div className="fw-bold mb-1" style={{ color: "#047857", fontSize: "0.85rem" }}>
                    ✅ Student created! Share these credentials once:
                  </div>
                  <div style={{ fontFamily: "monospace", color: "#1e293b", fontSize: "1rem" }}>
                    Username: <strong>{newCredentials.username}</strong>
                  </div>
                  <div style={{ fontFamily: "monospace", color: "#1e293b", fontSize: "1rem" }}>
                    PIN: <strong style={{ fontSize: "1.4rem", letterSpacing: "0.2em", color: "#b45309" }}>{newCredentials.pin}</strong>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(`Username: ${newCredentials.username}\nPIN: ${newCredentials.pin}`)}
                    style={{
                      marginTop: "8px",
                      background: "transparent",
                      border: "1px solid #10b981",
                      borderRadius: "6px",
                      color: "#047857",
                      fontSize: "0.78rem",
                      padding: "3px 10px",
                      cursor: "pointer"
                    }}
                  >
                    📋 Copy
                  </button>
                  <button
                    onClick={() => setNewCredentials(null)}
                    style={{
                      marginTop: "8px",
                      marginLeft: "8px",
                      background: "transparent",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      color: "#64748b",
                      fontSize: "0.78rem",
                      padding: "3px 10px",
                      cursor: "pointer"
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {students.length === 0 ? (
                <p style={{ color: "#64748b" }}>No students in your roster yet. Add one above!</p>
              ) : (
                <div style={{ maxHeight: "600px", overflowY: "auto" }}>
                  {students.map(student => {
                    const isAtRisk = student.hasDeficiencies || parseFloat(student.accuracy) < 70;
                    const accuracyColor = parseFloat(student.accuracy) >= 80 ? "#10b981" : 
                                         parseFloat(student.accuracy) >= 50 ? "#f59e0b" : "#ef4444";
                    
                    return (
                      <div
                        key={student._id}
                        onClick={() => handleStudentClick(student)}
                        className="card p-3 mb-2"
                        style={{
                          backgroundColor: selectedStudent?._id === student._id ? "#eff6ff" : "#ffffff",
                          border: isAtRisk ? "2px solid #ef4444" : "1px solid #e2e8f0",
                          borderRadius: "10px",
                          cursor: "pointer",
                          transition: "all 0.2s"
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f0f9ff"}
                        onMouseOut={(e) => {
                          if (selectedStudent?._id !== student._id) {
                            e.currentTarget.style.backgroundColor = "#ffffff";
                          }
                        }}>
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="d-flex align-items-center gap-2">
                              <h6 className="fw-bold mb-1" style={{ color: "#1e293b" }}>
                                {student.username}
                              </h6>
                              {isAtRisk && (
                                <span className="badge" style={{ backgroundColor: "rgba(239,68,68,0.12)", color: "#dc2626", fontSize: "0.7rem" }}>
                                  ⚠️ At Risk
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                              {student.email || <span style={{ fontStyle: "italic", opacity: 0.5 }}>PIN login</span>}
                            </div>
                          </div>
                            <div className="d-flex align-items-center gap-2">
                            <div className="text-end">
                              <div className="fw-bold" style={{ color: accuracyColor, fontSize: "1.2rem" }}>
                                {student.accuracy}%
                              </div>
                              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                                {student.totalGames} games
                              </div>
                            </div>
                            {student.email?.endsWith("@pin.local") && (
                              <button
                                onClick={(e) => handleResetPin(student, e)}
                                title="Reset PIN"
                                disabled={resetPinLoading === student._id}
                                style={{
                                  background: "transparent",
                                  border: "1px solid #f59e0b",
                                  borderRadius: "6px",
                                  color: "#f59e0b",
                                  fontSize: "0.72rem",
                                  padding: "3px 7px",
                                  cursor: "pointer",
                                  lineHeight: 1,
                                  whiteSpace: "nowrap"
                                }}
                              >
                                {resetPinLoading === student._id ? "…" : "🔑 PIN"}
                              </button>
                            )}
                            <button
                              onClick={(e) => handleRemoveStudent(student._id, e)}
                              title="Remove from roster"
                              style={{
                                background: "transparent",
                                border: "1px solid #ef4444",
                                borderRadius: "6px",
                                color: "#ef4444",
                                fontSize: "0.75rem",
                                padding: "3px 7px",
                                cursor: "pointer",
                                lineHeight: 1
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Student Detail Panel */}
          <div className="col-lg-5">
            {selectedStudent ? (
              <div className="card p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px" }}>
                <h5 className="fw-bold mb-3" style={{ color: "#1e293b" }}>
                  {selectedStudent.username}'s Performance
                </h5>

                {/* AI Tutor Feedback for this student */}
                <AIFeedbackCard studentId={selectedStudent._id} />

                {/* 👇 NEW: Risk Score Display */}
                {studentRiskData && (
                  <div 
                    className="card p-3 mb-3" 
                    style={{ 
                      backgroundColor: "#f8fafc", 
                      border: `2px solid ${studentRiskData.riskColor}`, 
                      borderRadius: "10px" 
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Risk Assessment</div>
                        <div className="fw-bold" style={{ color: "#1e293b" }}>
                          {studentRiskData.riskIcon} {studentRiskData.riskLevel} Risk
                        </div>
                      </div>
                      <div>
                        <div 
                          className="badge" 
                          style={{ 
                            backgroundColor: studentRiskData.riskColor, 
                            color: "#fff",
                            fontSize: "1.2rem",
                            padding: "0.4rem 0.8rem"
                          }}
                        >
                          {studentRiskData.riskScore}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="progress mb-2" style={{ height: "8px", backgroundColor: "#e2e8f0", borderRadius: "4px" }}>
                      <div 
                        className="progress-bar" 
                        style={{ width: `${studentRiskData.riskScore}%`, backgroundColor: studentRiskData.riskColor }}
                      />
                    </div>

                    <div className="row g-1">
                      <div className="col-6">
                        <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                          Accuracy: <strong style={{ color: "#1e293b" }}>{studentRiskData.factors.accuracy.score}%</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                          Load: <strong style={{ color: "#1e293b" }}>{studentRiskData.factors.cognitiveLoad.topicsWithHighLoad}/{studentRiskData.factors.cognitiveLoad.topicsAnalyzed}</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                          Deficiencies: <strong style={{ color: "#1e293b" }}>{studentRiskData.factors.deficiencies.count}</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                          Games: <strong style={{ color: "#1e293b" }}>{studentRiskData.factors.engagement.gamesPlayed}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="mb-3">
                  <div className="row g-2">
                    <div className="col-6">
                      <div className="card p-2 text-center" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                        <small style={{ color: "#64748b" }}>Accuracy</small>
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{selectedStudent.accuracy}%</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card p-2 text-center" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                        <small style={{ color: "#64748b" }}>Avg Score</small>
                        <div className="fw-bold" style={{ color: "#1e293b" }}>{selectedStudent.avgScore}</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card p-2 text-center" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                        <small style={{ color: "#64748b" }}>Correct</small>
                        <div className="fw-bold" style={{ color: "#10b981" }}>{selectedStudent.totalCorrect}</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card p-2 text-center" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                        <small style={{ color: "#64748b" }}>Wrong</small>
                        <div className="fw-bold" style={{ color: "#ef4444" }}>{selectedStudent.totalWrong}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <hr style={{ borderColor: "#e2e8f0" }} />

                <h6 className="fw-bold mb-3" style={{ color: "#1e293b" }}>Learning Deficiencies</h6>
                
                {studentDeficiencies.length === 0 ? (
                  <div className="alert-success-light p-3">
                    <div style={{ fontSize: "0.9rem" }}>
                      ✅ No deficiencies detected! This student is performing well.
                    </div>
                  </div>
                ) : (
                  studentDeficiencies.map(def => (
                    <div key={def.topic} className="card p-3 mb-2" style={{ backgroundColor: "rgba(239,68,68,0.06)", border: "1px solid #ef4444", borderRadius: "8px" }}>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="fw-bold text-capitalize mb-0" style={{ color: "#dc2626" }}>
                          {def.topic === "addition" && "➕"}
                          {def.topic === "subtraction" && "➖"}
                          {def.topic === "multiplication" && "✖️"}
                          {def.topic === "division" && "➗"}
                          {" "}{def.topic}
                        </h6>
                        <span className={`badge`} style={{ 
                          backgroundColor: def.riskLevel === "High" ? "rgba(239,68,68,0.15)" : def.riskLevel === "Medium" ? "rgba(245,158,11,0.15)" : "rgba(16,185,129,0.15)",
                          color: def.riskLevel === "High" ? "#dc2626" : def.riskLevel === "Medium" ? "#b45309" : "#047857",
                          fontSize: "0.7rem"
                        }}>
                          {def.riskLevel} Risk
                        </span>
                      </div>
                      <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                        <div>Accuracy: <strong>{def.accuracy}%</strong> ({def.correct}/{(def.correct || 0) + (def.wrong || 0)})</div>
                        <div>Avg Time: <strong>{def.avgTime}s</strong></div>
                        <div>Confidence: <strong>{def.confidence}%</strong></div>
                      </div>
                    </div>
                  ))
                )}

                {studentDeficiencies.length > 0 && (
                  <div className="alert-info-light p-3 mt-3">
                    <div style={{ fontSize: "0.85rem" }}>
                      💡 <strong>Recommendation:</strong> Provide targeted practice on {studentDeficiencies.map(d => d.topic).join(", ")}
                    </div>
                  </div>
                )}

                {/* 👇 NEW: Cognitive Load Analysis Section */}
                <hr style={{ borderColor: "#e2e8f0" }} />

                <h6 className="fw-bold mb-3" style={{ color: "#1e293b" }}>Cognitive Load Analysis</h6>
                
                {(() => {
                  const highLoadTopics = studentCognitiveLoad.filter(l => l.hasHighCognitiveLoad);
                  return highLoadTopics.length === 0 ? (
                    <div className="alert-success-light p-3">
                      <div style={{ fontSize: "0.9rem" }}>
                        ✅ No high cognitive load detected. Student is processing at normal pace.
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="alert-danger-light p-3 mb-3">
                        <div style={{ fontSize: "0.85rem", fontWeight: "bold" }}>
                          ⚠️ High cognitive load detected on {highLoadTopics.length} topic{highLoadTopics.length > 1 ? 's' : ''}
                        </div>
                        <div style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
                          Student is taking significantly longer than class average
                        </div>
                      </div>

                      {highLoadTopics.map(load => (
                        <div key={load.topic} className="card p-3 mb-2" style={{ backgroundColor: "rgba(239,68,68,0.06)", border: "1px solid #ef4444", borderRadius: "8px" }}>
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h6 className="fw-bold text-capitalize mb-0" style={{ color: "#dc2626" }}>
                              {load.topic === "addition" && "➕"}
                              {load.topic === "subtraction" && "➖"}
                              {load.topic === "multiplication" && "✖️"}
                              {load.topic === "division" && "➗"}
                              {" "}{load.topic}
                            </h6>
                            <span className="badge" style={{
                              backgroundColor: load.cognitiveLoadLevel === "High" ? "rgba(239,68,68,0.15)" : "rgba(249,115,22,0.15)",
                              color: load.cognitiveLoadLevel === "High" ? "#dc2626" : "#c2410c",
                              fontSize: "0.7rem"
                            }}>
                              {load.cognitiveLoadLevel}
                            </span>
                          </div>
                          <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                            <div className="d-flex justify-content-between mb-1">
                              <span>Student Time:</span>
                              <strong style={{ color: "#dc2626" }}>{load.avgTime}s</strong>
                            </div>
                            <div className="d-flex justify-content-between mb-1">
                              <span>Class Average:</span>
                              <strong>{load.classAvgTime}s</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span>Difference:</span>
                              <strong style={{ color: "#b45309" }}>+{load.percentSlower}% slower</strong>
                            </div>
                          </div>
                          <div className="mt-2" style={{ fontSize: "0.75rem", color: "#64748b", fontStyle: "italic" }}>
                            ({load.questionsAttempted} questions analyzed)
                          </div>
                        </div>
                      ))}

                      <div className="alert-warning-light p-3 mt-3">
                        <div style={{ fontSize: "0.85rem" }}>
                          💡 <strong>Recommendation:</strong> Student may benefit from additional instructional support on {highLoadTopics.map(l => l.topic).join(", ")}. Consider breaking down problems into smaller steps.
                        </div>
                      </div>
                    </>
                  );
                })()}

                {/* 👇 NEW: Mistake Patterns Analysis Section */}
                <hr style={{ borderColor: "#e2e8f0" }} />

                <h6 className="fw-bold mb-3" style={{ color: "#1e293b" }}>Mistake Pattern Analysis</h6>
                
                {studentMistakePatterns.summary.totalMistakes === 0 || !studentMistakePatterns.summary.totalMistakes ? (
                  <div className="alert-success-light p-3">
                    <div style={{ fontSize: "0.9rem" }}>
                      ✅ No mistakes recorded yet or excellent performance!
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Summary Stats */}
                    <div className="card p-3 mb-3" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <div className="row g-2">
                        <div className="col-6">
                          <div className="text-center">
                            <small style={{ color: "#64748b", fontSize: "0.75rem" }}>Total Mistakes</small>
                            <div className="fw-bold" style={{ color: "#ef4444" }}>{studentMistakePatterns.summary.totalMistakes}</div>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="text-center">
                            <small style={{ color: "#64748b", fontSize: "0.75rem" }}>Repeated Errors</small>
                            <div className="fw-bold" style={{ color: "#f59e0b" }}>{studentMistakePatterns.summary.repeatedMistakes || 0}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Top Patterns */}
                    {studentMistakePatterns.patterns.length > 0 ? (
                      <>
                        {studentMistakePatterns.patterns.slice(0, 3).map((pattern, idx) => {
                          let borderColor, icon, patternLabel;
                          
                          switch (pattern.type) {
                            case "operation_confusion":
                              borderColor = "#ef4444";
                              icon = "🔀";
                              patternLabel = "Operation Confusion";
                              break;
                            case "repeated_mistake":
                              borderColor = "#f59e0b";
                              icon = "🔄";
                              patternLabel = "Repeated Error";
                              break;
                            case "digit_reversal":
                              borderColor = "#8b5cf6";
                              icon = "🔃";
                              patternLabel = "Digit Reversal";
                              break;
                            case "calculation_error":
                              borderColor = "#3b82f6";
                              icon = "🧮";
                              patternLabel = "Calculation Error";
                              break;
                            default:
                              borderColor = "#6b7280";
                              icon = "⚠️";
                              patternLabel = "Other";
                          }

                          return (
                            <div key={idx} className="card p-3 mb-2" style={{ backgroundColor: "#f8fafc", border: `1px solid ${borderColor}`, borderRadius: "8px" }}>
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <div style={{ fontSize: "0.85rem" }}>
                                  <span style={{ fontSize: "1rem", marginRight: "0.5rem" }}>{icon}</span>
                                  <strong style={{ color: "#1e293b" }}>{patternLabel}</strong>
                                </div>
                                <span 
                                  className="badge" 
                                  style={{ 
                                    backgroundColor: borderColor, 
                                    color: "#fff",
                                    fontSize: "0.65rem"
                                  }}
                                >
                                  {pattern.severity}
                                </span>
                              </div>
                              
                              <div style={{ fontSize: "0.8rem", color: "#475569", marginBottom: "0.5rem" }}>
                                {pattern.description}
                              </div>
                              
                              <div style={{ fontSize: "0.75rem", color: "#64748b", backgroundColor: "#f1f5f9", padding: "0.4rem", borderRadius: "4px" }}>
                                <div><strong>Q:</strong> {pattern.question}</div>
                                {pattern.type !== "repeated_mistake" && (
                                  <>
                                    <div><strong>Student:</strong> {pattern.studentAnswer} | <strong>Correct:</strong> {pattern.correctAnswer}</div>
                                  </>
                                )}
                                {pattern.type === "repeated_mistake" && (
                                  <div style={{ color: "#f59e0b" }}><strong>Wrong {pattern.timesWrong} times</strong></div>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {studentMistakePatterns.patterns.length > 3 && (
                          <div className="text-center mt-2" style={{ fontSize: "0.8rem", color: "#64748b" }}>
                            + {studentMistakePatterns.patterns.length - 3} more pattern{studentMistakePatterns.patterns.length - 3 > 1 ? 's' : ''} detected
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="alert-info-light p-3">
                        <div style={{ fontSize: "0.85rem" }}>
                          Mistakes recorded but no specific patterns detected yet.
                        </div>
                      </div>
                    )}

                    {/* Recommendations */}
                    {studentMistakePatterns.summary.operationConfusion && (
                      <div className="alert-danger-light p-3 mt-3">
                        <div style={{ fontSize: "0.8rem" }}>
                          <strong>🎯 Key Issue:</strong> Operation confusion detected. Student needs practice identifying operation symbols.
                        </div>
                      </div>
                    )}

                    {studentMistakePatterns.summary.repeatedMistakes > 0 && (
                      <div className="alert-warning-light p-3 mt-2">
                        <div style={{ fontSize: "0.8rem" }}>
                          <strong>💡 Focus:</strong> Student makes repeated errors on specific questions. Targeted practice needed.
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="card p-5 text-center" style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px" }}>
                <div style={{ fontSize: "3rem", opacity: 0.3 }}>👤</div>
                <p style={{ color: "#94a3b8" }}>Select a student to view detailed analysis</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
