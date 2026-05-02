import React, { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer
} from "recharts";
import ReactMarkdown from "react-markdown";
import { API_BASE } from "../config";

// ========== Helper functions ==========

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function generateProblem(difficulty) {
  const ops = ["+", "-", "×", "÷"];
  let range = 12;
  if (difficulty === "easy") range = 10;
  if (difficulty === "medium") range = 20;
  if (difficulty === "hard") range = 50;
  const op = ops[randInt(0, ops.length - 1)];
  let a = randInt(1, range);
  let b = randInt(1, range);
  if (op === "-") { if (b > a) [a, b] = [b, a]; }
  if (op === "÷") { a = a * b; }
  let answer;
  let topic; // 👈 NEW: topic classification
  switch (op) {
    case "+": 
      answer = a + b; 
      topic = "addition";
      break;
    case "-": 
      answer = a - b; 
      topic = "subtraction";
      break;
    case "×": 
      answer = a * b; 
      topic = "multiplication";
      break;
    case "÷": 
      answer = a / b; 
      topic = "division";
      break;
    default: 
      answer = 0;
      topic = "unknown";
  }
  return { question: `${a} ${op} ${b}`, answer, topic }; // 👈 include topic
}

// ========== Main Component ==========

export default function ZetamacClone() {
  const GAME_DURATION = 120;

  const [difficulty, setDifficulty] = useState("easy");
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [problem, setProblem] = useState(null);
  const [input, setInput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [scoreHistory, setScoreHistory] = useState([]);
  const [allTimelines, setAllTimelines] = useState([]);
  const [currentTimeline, setCurrentTimeline] = useState([]);
  const [wrongAttempts, setWrongAttempts] = useState([]);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [popEmoji, setPopEmoji] = useState("");
  const [showPop, setShowPop] = useState(false);
  const [scoreFlash, setScoreFlash] = useState(false);
  const inputRef = useRef(null);

  // Fetch game history per difficulty from backend when difficulty changes or game ends
  const fetchHistory = async (diff) => {
    try {
      const res = await fetch(`${API_BASE}/api/game/history`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Filter games by difficulty and extract scores/timelines
        const filtered = data.games.filter(g => g.difficulty === diff);
        setScoreHistory(filtered.map((g, idx) => ({ game: idx + 1, score: g.score })));
        setAllTimelines(filtered.map(g => g.timeline));
      }
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  useEffect(() => {
    fetchHistory(difficulty);
  }, [difficulty]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft <= 0) {
      setIsRunning(false);
      saveGame();
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  // Save current game to backend only
  const saveGame = async () => {
    try {
      await fetch(`${API_BASE}/api/game/save`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          difficulty,
          score,
          timeline: currentTimeline,
          wrongAttempts // 👈 NEW: include wrong attempts
        }),
      });
      fetchHistory(difficulty);   // refresh local history display
    } catch (err) {
      console.error("Failed to save game", err);
    }
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setProblem(generateProblem(difficulty));
    setInput("");
    setCurrentTimeline([]);
    setWrongAttempts([]); // 👈 NEW: reset wrong attempts
    setIsRunning(true);
    setAnalysisResult(null);
  };

  const goBackToMenu = () => {
    setIsRunning(false);
    setTimeLeft(GAME_DURATION);
    setProblem(null);
    setInput("");
  };

  const submitAnswer = () => {
    const parsed = Number(input);
    if (!Number.isFinite(parsed) || input.trim() === "") return;
    if (!problem) return;

    const elapsed = GAME_DURATION - timeLeft + 1;

    if (parsed === problem.answer) {
      setCurrentTimeline(prev => {
        const lastElapsed = prev.length ? prev[prev.length - 1].elapsed : 0;
        const timeslot = elapsed - lastElapsed;
        return [...prev, { 
          elapsed, 
          timeslot, 
          question: problem.question, 
          answer: problem.answer,
          topic: problem.topic,
          correct: true
        }];
      });

      // Correct answer animations
      const emojis = ["⭐", "🎉", "✨", "💫", "🌟", "🎯", "🔥"];
      setPopEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
      setShowPop(true);
      setScoreFlash(true);
      setTimeout(() => { setShowPop(false); setScoreFlash(false); }, 600);

      setScore(s => s + 1);
      setProblem(generateProblem(difficulty));
      setInput("");
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      const lastElapsed = currentTimeline.length ? currentTimeline[currentTimeline.length - 1].elapsed : 0;
      const timeTaken = elapsed - lastElapsed;
      
      setWrongAttempts(prev => [...prev, {
        question: problem.question,
        studentAnswer: parsed,
        correctAnswer: problem.answer,
        topic: problem.topic,
        timeTaken
      }]);

      // Wrong answer shake animation
      setShake(true);
      setTimeout(() => setShake(false), 400);
    }
  };

  const clearHistory = (mode) => {
    // Keep the old localStorage clearHistory method unchanged, but it won't be relevant
    setScoreHistory([]);
    setAllTimelines([]);
  };

  const sendTimelineToPerplexity = async () => {
    setAnalysisLoading(true);
    setAnalysisResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/ai/feedback`, {
        method: "GET",
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.feedback) {
        const { insight, practice, encouragement } = data.feedback;
        setAnalysisResult(`**Insight:** ${insight}\n\n**Practice:** ${practice}\n\n**Encouragement:** ${encouragement}`);
      } else {
        setAnalysisResult("Could not load AI feedback. Make sure you are logged in and have played some games.");
      }
    } catch (err) {
      setAnalysisResult("Error fetching AI feedback. The backend may be offline.");
    } finally {
      setAnalysisLoading(false);
    }
  };

  const modeScores    = scoreHistory;
  const modeTimelines = allTimelines;
  const lastScore     = modeScores.length ? modeScores[modeScores.length - 1].score : null;

  // ─── Timer color logic ──────────────────────────────────────────────────────
  const timerPct   = timeLeft / GAME_DURATION;
  const timerColor = timerPct > 0.5 ? "#10b981" : timerPct > 0.25 ? "#f59e0b" : "#ef4444";
  const timerPulse = timerPct <= 0.15;

  // ─── Star rating (0-3 stars based on score) ─────────────────────────────────
  const getStars = (s) => {
    if (s >= 20) return 3;
    if (s >= 10) return 2;
    if (s >= 5)  return 1;
    return 0;
  };

  // Difficulty badge colours
  const diffColors = {
    easy:   { bg: "#d1fae5", color: "#065f46", border: "#10b981" },
    medium: { bg: "#fef3c7", color: "#78350f", border: "#f59e0b" },
    hard:   { bg: "#fee2e2", color: "#7f1d1d", border: "#ef4444" }
  };

  return (
    <>
      {/* ── Keyframe styles injected once ─────────────────────────────────── */}
      <style>{`
        @keyframes quizShake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-6px)}
          80%{transform:translateX(6px)}
        }
        @keyframes quizPop {
          0%{transform:scale(0) translateY(0);opacity:1}
          60%{transform:scale(1.4) translateY(-24px);opacity:1}
          100%{transform:scale(1) translateY(-48px);opacity:0}
        }
        @keyframes quizPulse {
          0%,100%{transform:scale(1)}
          50%{transform:scale(1.06)}
        }
        @keyframes quizScoreFlash {
          0%,100%{color:#10b981}
          50%{color:#ffffff;text-shadow:0 0 12px #10b981}
        }
        @keyframes quizBounceIn {
          0%{transform:scale(0.6);opacity:0}
          70%{transform:scale(1.1)}
          100%{transform:scale(1);opacity:1}
        }
        @keyframes confettiFall {
          0%{transform:translateY(-20px) rotate(0deg);opacity:1}
          100%{transform:translateY(120px) rotate(360deg);opacity:0}
        }
        .quiz-card {
          background: #ffffff;
          border-radius: 24px;
          box-shadow: 0 8px 40px rgba(99,102,241,0.18);
        }
        .quiz-difficulty-btn {
          border-radius: 12px;
          font-weight: 700;
          padding: 8px 22px;
          font-size: 1rem;
          border: 2px solid transparent;
          transition: all 0.2s;
        }
        .quiz-difficulty-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #fdf4ff 0%, #eff6ff 50%, #f0fdf4 100%)",
        padding: "24px 16px",
        fontFamily: "'Inter', sans-serif"
      }}>
        <div style={{ maxWidth: "660px", margin: "0 auto" }}>

          {/* ── Header ────────────────────────────────────────────────────── */}
          <div className="text-center mb-4">
            <h1 style={{ fontSize: "2.2rem", fontWeight: 800, color: "#4f46e5", margin: 0 }}>
              🧮 Math Blitz!
            </h1>
            <p style={{ color: "#6b7280", fontWeight: 500, marginTop: "4px" }}>
              How fast can you go? ⚡
            </p>
          </div>

          {/* ══════════════ GAME RUNNING ══════════════ */}
          {isRunning ? (
            <div className="quiz-card p-4 text-center" style={{ position: "relative", overflow: "hidden" }}>

              {/* Floating emoji pop */}
              {showPop && (
                <div style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%,-50%)",
                  fontSize: "2.5rem",
                  zIndex: 10,
                  animation: "quizPop 0.6s ease forwards",
                  pointerEvents: "none"
                }}>
                  {popEmoji}
                </div>
              )}

              {/* Top bar: back + timer + score */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <button
                  onClick={goBackToMenu}
                  style={{
                    background: "transparent",
                    border: "2px solid #e5e7eb",
                    borderRadius: "10px",
                    color: "#6b7280",
                    padding: "6px 14px",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = "#ef4444"; e.currentTarget.style.color = "#ef4444"; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#6b7280"; }}
                >
                  ← Quit
                </button>

                {/* Timer pill */}
                <div style={{
                  background: timerColor,
                  color: "#fff",
                  padding: "6px 18px",
                  borderRadius: "999px",
                  fontWeight: 800,
                  fontSize: "1.3rem",
                  animation: timerPulse ? "quizPulse 0.6s ease infinite" : "none",
                  boxShadow: `0 0 16px ${timerColor}88`,
                  minWidth: "80px",
                  textAlign: "center"
                }}>
                  ⏱ {timeLeft}s
                </div>

                {/* Score badge */}
                <div style={{
                  background: "#f0fdf4",
                  border: "2px solid #10b981",
                  color: scoreFlash ? "#fff" : "#10b981",
                  padding: "6px 16px",
                  borderRadius: "999px",
                  fontWeight: 800,
                  fontSize: "1.3rem",
                  animation: scoreFlash ? "quizScoreFlash 0.5s ease" : "none",
                  minWidth: "70px",
                  textAlign: "center"
                }}>
                  ⭐ {score}
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ height: "6px", background: "#e5e7eb", borderRadius: "999px", marginBottom: "28px" }}>
                <div style={{
                  height: "100%",
                  width: `${(timeLeft / GAME_DURATION) * 100}%`,
                  background: `linear-gradient(90deg, ${timerColor}, #818cf8)`,
                  borderRadius: "999px",
                  transition: "width 1s linear"
                }} />
              </div>

              {/* Question */}
              {problem && (
                <div style={{
                  fontSize: "3.5rem",
                  fontWeight: 900,
                  color: "#1e1b4b",
                  letterSpacing: "-1px",
                  marginBottom: "24px",
                  animation: "quizBounceIn 0.25s ease"
                }}>
                  {problem.question} = ?
                </div>
              )}

              {/* Answer input */}
              <div style={{
                animation: shake ? "quizShake 0.4s ease" : "none",
                position: "relative"
              }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && submitAnswer()}
                  style={{
                    width: "100%",
                    fontSize: "2rem",
                    fontWeight: 700,
                    textAlign: "center",
                    border: shake ? "3px solid #ef4444" : "3px solid #a5b4fc",
                    borderRadius: "16px",
                    padding: "12px",
                    background: shake ? "#fef2f2" : "#f8f9ff",
                    color: shake ? "#ef4444" : "#1e1b4b",
                    outline: "none",
                    transition: "border-color 0.2s, background 0.2s",
                    boxShadow: shake ? "0 0 0 4px #fee2e2" : "0 0 0 3px #e0e7ff"
                  }}
                  autoFocus
                  spellCheck={false}
                  placeholder="?"
                />
                {shake && (
                  <div style={{ color: "#ef4444", fontWeight: 700, marginTop: "8px", fontSize: "1rem" }}>
                    ❌ Try again!
                  </div>
                )}
              </div>

              {/* Topic chip */}
              {problem && (
                <div style={{ marginTop: "16px" }}>
                  <span style={{
                    background: "#ede9fe",
                    color: "#7c3aed",
                    padding: "4px 14px",
                    borderRadius: "999px",
                    fontSize: "0.82rem",
                    fontWeight: 700
                  }}>
                    {problem.topic === "addition" && "➕ Addition"}
                    {problem.topic === "subtraction" && "➖ Subtraction"}
                    {problem.topic === "multiplication" && "✖️ Multiplication"}
                    {problem.topic === "division" && "➗ Division"}
                  </span>
                </div>
              )}
            </div>

          ) : (
            <>
              {/* ══════════════ GAME OVER ══════════════ */}
              {!isRunning && problem && (
                <div className="quiz-card p-4 text-center mb-4" style={{ animation: "quizBounceIn 0.4s ease" }}>
                  <div style={{ fontSize: "4rem", marginBottom: "8px" }}>
                    {getStars(score) === 3 ? "🏆" : getStars(score) === 2 ? "🎉" : getStars(score) === 1 ? "😊" : "💪"}
                  </div>
                  <h2 style={{ fontWeight: 900, color: "#1e1b4b", fontSize: "2rem" }}>Time's up!</h2>
                  <div style={{ fontSize: "1.1rem", color: "#6b7280", marginBottom: "16px" }}>
                    {"⭐".repeat(getStars(score))}{"☆".repeat(3 - getStars(score))}
                  </div>
                  <div style={{ fontSize: "1rem", color: "#6b7280", marginBottom: "4px" }}>Your score</div>
                  <div style={{ fontSize: "4rem", fontWeight: 900, color: "#10b981", lineHeight: 1.1 }}>{score}</div>
                  {lastScore !== null && (
                    <div style={{ color: "#9ca3af", fontSize: "0.9rem", marginTop: "4px" }}>
                      Previous best: <strong>{lastScore}</strong>
                      {score > lastScore && <span style={{ color: "#f59e0b", marginLeft: "6px" }}>🆙 New best!</span>}
                    </div>
                  )}
                  <div className="d-flex gap-3 justify-content-center mt-4">
                    <button
                      onClick={startGame}
                      style={{
                        background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "14px",
                        padding: "12px 30px",
                        fontSize: "1.1rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 4px 14px rgba(79,70,229,0.4)",
                        transition: "all 0.2s"
                      }}
                      onMouseOver={e => e.currentTarget.style.filter = "brightness(1.1)"}
                      onMouseOut={e => e.currentTarget.style.filter = "none"}
                    >
                      🔄 Play Again
                    </button>
                    <button
                      onClick={goBackToMenu}
                      style={{
                        background: "#f3f4f6",
                        color: "#374151",
                        border: "2px solid #e5e7eb",
                        borderRadius: "14px",
                        padding: "12px 24px",
                        fontSize: "1rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                    >
                      🏠 Menu
                    </button>
                  </div>
                </div>
              )}

              {/* ══════════════ MENU ══════════════ */}
              {!problem && (
                <div className="quiz-card p-4 mb-4">
                  <h5 style={{ fontWeight: 800, color: "#1e1b4b", marginBottom: "12px" }}>
                    🎮 Choose Difficulty
                  </h5>
                  <div className="d-flex gap-3 mb-4 flex-wrap">
                    {["easy", "medium", "hard"].map(m => {
                      const dc = diffColors[m];
                      const active = difficulty === m;
                      return (
                        <button
                          key={m}
                          className="quiz-difficulty-btn"
                          onClick={() => { setDifficulty(m); goBackToMenu(); }}
                          style={{
                            background: active ? dc.bg : "#f9fafb",
                            color: active ? dc.color : "#6b7280",
                            borderColor: active ? dc.border : "#e5e7eb",
                            transform: active ? "scale(1.05)" : "scale(1)"
                          }}
                        >
                          {m === "easy" && "🟢"}{m === "medium" && "🟡"}{m === "hard" && "🔴"}{" "}
                          {m.charAt(0).toUpperCase() + m.slice(1)}
                        </button>
                      );
                    })}
                  </div>

                  {lastScore !== null && (
                    <div style={{
                      background: "#f0fdf4",
                      border: "2px solid #10b981",
                      borderRadius: "12px",
                      padding: "10px 16px",
                      marginBottom: "20px",
                      fontSize: "0.95rem",
                      color: "#065f46",
                      fontWeight: 600
                    }}>
                      🏅 Last score ({difficulty}): <strong>{lastScore}</strong>
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-3">
                    <button
                      onClick={startGame}
                      style={{
                        background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "14px",
                        padding: "12px 32px",
                        fontSize: "1.1rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 4px 14px rgba(79,70,229,0.35)",
                        transition: "all 0.2s"
                      }}
                      onMouseOver={e => e.currentTarget.style.filter = "brightness(1.1)"}
                      onMouseOut={e => e.currentTarget.style.filter = "none"}
                    >
                      🚀 Start Game
                    </button>
                    <button
                      onClick={() => clearHistory(difficulty)}
                      style={{
                        background: "#f3f4f6",
                        color: "#374151",
                        border: "2px solid #e5e7eb",
                        borderRadius: "14px",
                        padding: "12px 20px",
                        fontSize: "1rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                    >
                      🗑 Clear History
                    </button>
                    <button
                      onClick={analysisLoading ? undefined : sendTimelineToPerplexity}
                      disabled={analysisLoading}
                      style={{
                        background: analysisLoading ? "#e5e7eb" : "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
                        color: analysisLoading ? "#9ca3af" : "#fff",
                        border: "none",
                        borderRadius: "14px",
                        padding: "12px 20px",
                        fontSize: "1rem",
                        fontWeight: 700,
                        cursor: analysisLoading ? "not-allowed" : "pointer",
                        boxShadow: analysisLoading ? "none" : "0 4px 14px rgba(245,158,11,0.35)",
                        transition: "all 0.2s"
                      }}
                    >
                      {analysisLoading ? (
                        <><span className="spinner-border spinner-border-sm me-1" />Analyzing…</>
                      ) : "🤖 AI Analysis"}
                    </button>
                  </div>
                </div>
              )}

              {/* ══════════════ STATS PANELS ══════════════ */}
              <div className="row g-3 mt-1">
                <div className="col-md-6">
                  <div className="quiz-card p-3" style={{ minHeight: "260px" }}>
                    <h6 style={{ fontWeight: 800, color: "#1e1b4b", marginBottom: "12px" }}>
                      📈 Score History <span style={{ color: "#9ca3af", fontWeight: 500, fontSize: "0.85em" }}>({difficulty})</span>
                    </h6>
                    {modeScores.length === 0 ? (
                      <p style={{ color: "#9ca3af", fontSize: "0.9rem" }}>No scores yet — play a game!</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={modeScores}>
                          <CartesianGrid stroke="#e5e7eb" />
                          <XAxis dataKey="game" stroke="#9ca3af" />
                          <YAxis stroke="#9ca3af" allowDecimals={false} />
                          <Tooltip
                            contentStyle={{ backgroundColor: "#fffbf5", border: "1px solid #fde68a", borderRadius: "8px", color: "#1e1b4b" }}
                          />
                          <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={3} dot={{ r: 5, fill: "#7c3aed" }} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="quiz-card p-3" style={{ minHeight: "260px", maxHeight: "320px", overflowY: "auto" }}>
                    <h6 style={{ fontWeight: 800, color: "#1e1b4b", marginBottom: "12px" }}>
                      📝 Game Timelines <span style={{ color: "#9ca3af", fontWeight: 500, fontSize: "0.85em" }}>({difficulty})</span>
                    </h6>
                    {modeTimelines.length === 0 ? (
                      <p style={{ color: "#9ca3af", fontSize: "0.9rem" }}>No timelines available yet.</p>
                    ) : (
                      modeTimelines.map((timeline, gameIdx) => (
                        <div key={gameIdx} className="mb-3" style={{ borderBottom: "1px solid #f3f4f6", paddingBottom: "8px" }}>
                          <div style={{ fontWeight: 700, color: "#4f46e5", marginBottom: "4px", fontSize: "0.85rem" }}>
                            Game {gameIdx + 1}
                          </div>
                          {timeline.length === 0 ? (
                            <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>No data</p>
                          ) : (
                            timeline.map((entry, idx) => (
                              <div key={idx} className="d-flex justify-content-between" style={{ fontSize: "0.8rem", color: "#6b7280" }}>
                                <span style={{ color: "#7c3aed", fontWeight: 600 }}>{entry.timeslot}s</span>
                                <span>{entry.question} = {entry.answer}</span>
                              </div>
                            ))
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* AI Analysis Panel */}
          {analysisResult && !isRunning && (
            <div className="quiz-card p-4 mt-4">
              <h5 style={{ fontWeight: 800, color: "#1e1b4b" }}>🤖 AI Feedback</h5>
              <div style={{ color: "#374151", fontSize: "1rem", lineHeight: 1.7 }}>
                <ReactMarkdown
                  components={{
                    strong: ({node, ...props}) => <strong style={{ color: "#7c3aed" }} {...props} />,
                    h2:     ({node, ...props}) => <h2 style={{ color: "#1e1b4b", fontSize: "1.2em" }} {...props} />,
                    h3:     ({node, ...props}) => <h3 style={{ color: "#1e1b4b", fontSize: "1.05em" }} {...props} />,
                    ul:     ({node, ...props}) => <ul style={{ paddingLeft: "1.4em" }} {...props} />,
                    li:     ({node, ...props}) => <li style={{ marginBottom: "6px" }} {...props} />,
                    p:      ({node, ...props}) => <p style={{ margin: "6px 0" }} {...props} />,
                  }}
                >
                  {analysisResult}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
