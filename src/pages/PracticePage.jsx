import React, { useState, useEffect } from "react";
import { API_BASE } from "../config";

export default function PracticePage() {
  const [recommendations, setRecommendations] = useState(null);
  const [weakTopics, setWeakTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [practiceMode, setPracticeMode] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [timeline, setTimeline] = useState([]);
  const [wrongAttempts, setWrongAttempts] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [practiceHistory, setPracticeHistory] = useState([]);

  // Fetch practice recommendations on load
  useEffect(() => {
    fetchRecommendations();
    fetchPracticeHistory();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/practice/recommendations?count=15`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRecommendations(data.recommendations || []);
        setWeakTopics(data.weakTopics || []);
      }
    } catch (err) {
      console.error("Failed to fetch recommendations", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPracticeHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/practice/history`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPracticeHistory(data.sessions || []);
      }
    } catch (err) {
      console.error("Failed to fetch practice history", err);
    }
  };

  const startPractice = async (questionCount = 10) => {
    try {
      const res = await fetch(`${API_BASE}/api/practice/start`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: questionCount })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQuestions(data.questions || []);
        setCurrentQuestionIndex(0);
        setScore(0);
        setTimeline([]);
        setWrongAttempts([]);
        setInput("");
        setStartTime(Date.now());
        setPracticeMode(true);
      }
    } catch (err) {
      console.error("Failed to start practice", err);
    }
  };

  const submitAnswer = () => {
    if (!questions[currentQuestionIndex]) return;
    
    const parsed = Number(input);
    if (!Number.isFinite(parsed)) return;

    const currentQuestion = questions[currentQuestionIndex];
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    if (parsed === currentQuestion.answer) {
      // Correct answer
      setScore(s => s + 1);
      setTimeline(prev => [...prev, {
        elapsed: timeTaken,
        timeslot: prev.length > 0 ? timeTaken - prev[prev.length - 1].elapsed : timeTaken,
        question: currentQuestion.question,
        answer: currentQuestion.answer,
        topic: currentQuestion.topic,
        correct: true
      }]);
    } else {
      // Wrong answer
      setWrongAttempts(prev => [...prev, {
        question: currentQuestion.question,
        studentAnswer: parsed,
        correctAnswer: currentQuestion.answer,
        topic: currentQuestion.topic,
        timeTaken: prev.length > 0 ? timeTaken - prev[prev.length - 1].timeTaken : timeTaken
      }]);
    }

    setInput("");
    
    // Move to next question or finish
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
    } else {
      finishPractice(timeTaken);
    }
  };

  const finishPractice = async (totalTime) => {
    try {
      await fetch(`${API_BASE}/api/practice/save`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score,
          timeline,
          wrongAttempts,
          totalTime,
          questionsAnswered: timeline.length
        })
      });
      
      // Reset practice mode and refresh recommendations
      setPracticeMode(false);
      fetchRecommendations();
      fetchPracticeHistory();
    } catch (err) {
      console.error("Failed to save practice", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      submitAnswer();
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case "High": return "#ef4444";
      case "Medium": return "#f59e0b";
      case "Low": return "#10b981";
      default: return "#6b7280";
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "70vh" }}>
        <div className="spinner-border" style={{ color: "#8b5cf6" }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Practice Mode UI
  if (practiceMode) {
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)", padding: "40px 20px" }}>
        <div className="container" style={{ maxWidth: "800px" }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold" style={{ color: "#1e40af", margin: 0 }}>
              🎯 Practice Mode
            </h2>
            <button 
              className="btn btn-outline-light btn-sm"
              onClick={() => {
                if (window.confirm("Exit practice? Progress will be saved.")) {
                  finishPractice(Math.floor((Date.now() - startTime) / 1000));
                }
              }}
            >
              Exit Practice
            </button>
          </div>

          {/* Progress Bar */}
          <div className="glass-card p-3 mb-4">
            <div className="d-flex justify-content-between mb-2">
              <span style={{ color: "#64748b", fontSize: "0.9rem" }}>
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span style={{ color: "#cbd5e1", fontSize: "0.9rem" }}>
                Score: {score}/{questions.length}
              </span>
            </div>
            <div className="progress" style={{ height: "8px", borderRadius: "10px", backgroundColor: "#e0f2fe" }}>
              <div 
                className="progress-bar" 
                style={{ 
                  width: `${progress}%`, 
                  background: "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)",
                  transition: "width 0.3s ease"
                }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="glass-card p-5 text-center" style={{ marginTop: "40px" }}>
            <div className="badge mb-3" style={{ 
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", 
              color: "white", 
              fontSize: "0.85rem" 
            }}>
              {currentQuestion.topic.toUpperCase()}
            </div>
            <h1 style={{ 
              fontSize: "3.5rem", 
              color: "#1e40af", 
              fontWeight: "700", 
              marginBottom: "30px",
              fontFamily: "monospace"
            }}>
              {currentQuestion.question}
            </h1>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Your answer..."
              autoFocus
              style={{
                width: "100%",
                maxWidth: "300px",
                padding: "15px 20px",
                fontSize: "1.5rem",
                textAlign: "center",
                border: "2px solid #3b82f6",
                borderRadius: "12px",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                outline: "none",
                fontWeight: "600"
              }}
            />
            <br />
            <button
              onClick={submitAnswer}
              className="btn btn-lg mt-4"
              style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                padding: "12px 40px",
                fontSize: "1.1rem",
                fontWeight: "600",
                border: "none",
                borderRadius: "12px",
                boxShadow: "0 4px 15px rgba(59, 130, 246, 0.4)"
              }}
            >
              Submit →
            </button>
          </div>

          {/* Stats */}
          <div className="row mt-4">
            <div className="col-md-6">
              <div className="glass-card p-3 text-center">
                <div style={{ fontSize: "1.8rem", fontWeight: "700", color: "#10b981" }}>
                  {score}
                </div>
                <div style={{ color: "#64748b", fontSize: "0.9rem" }}>Correct</div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="glass-card p-3 text-center">
                <div style={{ fontSize: "1.8rem", fontWeight: "700", color: "#ef4444" }}>
                  {wrongAttempts.length}
                </div>
                <div style={{ color: "#64748b", fontSize: "0.9rem" }}>Wrong</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Practice Dashboard UI
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ffffff 100%)", padding: "40px 20px" }}>
      <div className="container" style={{ maxWidth: "1200px" }}>
        <div className="text-center mb-5">
          <h1 className="fw-bold" style={{ color: "#1e40af", fontSize: "2.5rem" }}>
            🎯 Personalized Practice
          </h1>
          <p style={{ color: "#64748b", fontSize: "1.1rem" }}>
            AI-powered exercises targeting your weak areas
          </p>
        </div>

        {/* Practice Start Options */}
        <div className="row mb-5">
          <div className="col-md-4">
            <div className="glass-card p-4 text-center h-100" style={{ cursor: "pointer" }}
              onClick={() => startPractice(10)}>
              <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>⚡</div>
              <h4 style={{ color: "#1e40af", marginBottom: "10px" }}>Quick Practice</h4>
              <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "15px" }}>
                10 targeted questions
              </p>
              <button className="btn w-100" style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                fontWeight: "600",
                border: "none"
              }}>
                Start →
              </button>
            </div>
          </div>
          <div className="col-md-4">
            <div className="glass-card p-4 text-center h-100" style={{ cursor: "pointer" }}
              onClick={() => startPractice(20)}>
              <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>🎯</div>
              <h4 style={{ color: "#1e40af", marginBottom: "10px" }}>Standard Practice</h4>
              <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "15px" }}>
                20 focused questions
              </p>
              <button className="btn w-100" style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                fontWeight: "600",
                border: "none"
              }}>
                Start →
              </button>
            </div>
          </div>
          <div className="col-md-4">
            <div className="glass-card p-4 text-center h-100" style={{ cursor: "pointer" }}
              onClick={() => startPractice(30)}>
              <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>🔥</div>
              <h4 style={{ color: "#1e40af", marginBottom: "10px" }}>Intensive Practice</h4>
              <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "15px" }}>
                30 challenging questions
              </p>
              <button className="btn w-100" style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                fontWeight: "600",
                border: "none"
              }}>
                Start →
              </button>
            </div>
          </div>
        </div>

        {/* Weak Topics Section */}
        {weakTopics.length > 0 && (
          <div className="mb-5">
            <h3 className="fw-bold mb-3" style={{ color: "#1e40af" }}>
              📊 Your Weak Areas
            </h3>
            <div className="row">
              {weakTopics.map((topic, idx) => (
                <div key={idx} className="col-md-6 mb-3">
                  <div className="glass-card p-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="fw-bold mb-0" style={{ color: "#1e40af", textTransform: "capitalize" }}>
                        {topic.topic}
                      </h5>
                      <span className="badge" style={{ 
                        backgroundColor: getPriorityColor(topic.priority), 
                        color: "white",
                        padding: "5px 12px"
                      }}>
                        {topic.priority}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between" style={{ fontSize: "0.9rem", color: "#64748b" }}>
                      <span>Accuracy: <strong style={{ color: "#1e40af" }}>{topic.accuracy}%</strong></span>
                      <span>Avg Time: <strong style={{ color: "#1e40af" }}>{topic.avgTime}s</strong></span>
                      <span>Questions: <strong style={{ color: "#1e40af" }}>{topic.totalQuestions}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <div className="mb-5">
            <h3 className="fw-bold mb-3" style={{ color: "#1e40af" }}>
              💡 Personalized Recommendations
            </h3>
            <div className="glass-card p-4">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="mb-3 pb-3" style={{ borderBottom: idx < recommendations.length - 1 ? "1px solid #e2e8f0" : "none" }}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <p className="mb-1" style={{ color: "#1e40af", fontSize: "1rem", fontWeight: "500" }}>
                        {rec.message}
                      </p>
                      <small style={{ color: "#64748b" }}>
                        Target: {rec.targetAccuracy} • Suggested: {rec.suggestedQuestions} questions
                      </small>
                    </div>
                    <div className="badge" style={{ 
                      background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", 
                      color: "white",
                      textTransform: "capitalize",
                      padding: "5px 10px"
                    }}>
                      {rec.topic.replace("_", " ")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Practice History */}
        {practiceHistory.length > 0 && (
          <div>
            <h3 className="fw-bold mb-3" style={{ color: "#1e40af" }}>
              📚 Recent Practice Sessions
            </h3>
            <div className="glass-card p-4">
              <div className="table-responsive">
                <table className="table table-hover" style={{ color: "#475569" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                      <th style={{ color: "#64748b", fontWeight: "600" }}>Date</th>
                      <th style={{ color: "#64748b", fontWeight: "600" }}>Score</th>
                      <th style={{ color: "#64748b", fontWeight: "600" }}>Questions</th>
                      <th style={{ color: "#64748b", fontWeight: "600" }}>Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {practiceHistory.slice(0, 10).map((session, idx) => {
                      const totalQuestions = session.timeline.length + (session.wrongAttempts?.length || 0);
                      const accuracy = totalQuestions > 0 ? ((session.timeline.length / totalQuestions) * 100).toFixed(1) : 0;
                      return (
                        <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td>{new Date(session.date).toLocaleDateString()}</td>
                          <td><strong style={{ color: "#10b981" }}>{session.score}</strong></td>
                          <td>{totalQuestions}</td>
                          <td>
                            <span style={{ 
                              color: accuracy >= 70 ? "#10b981" : accuracy >= 50 ? "#f59e0b" : "#ef4444",
                              fontWeight: "600"
                            }}>
                              {accuracy}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
