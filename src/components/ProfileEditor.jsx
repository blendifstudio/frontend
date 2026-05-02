import React, { useState, useEffect } from "react";
import { API_BASE } from "../config";

export default function ProfileEditor({ user }) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({});
  const [roleInfo, setRoleInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    fetchFullProfile();
  }, []);

  const fetchFullProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/profile`, {
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile || {});
        if (user?.role === "student") {
          setRoleInfo(data.studentInfo || {});
        } else if (user?.role === "teacher") {
          setRoleInfo(data.teacherInfo || {});
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleRoleInfoChange = (field, value) => {
    setRoleInfo({ ...roleInfo, [field]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ text: "", type: "" });
    
    try {
      const updateData = { profile };
      
      if (user?.role === "student") {
        updateData.studentInfo = roleInfo;
      } else if (user?.role === "teacher") {
        updateData.teacherInfo = roleInfo;
      }

      const res = await fetch(`${API_BASE}/api/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updateData)
      });

      const data = await res.json();
      
      if (res.ok && data.success) {
        setMessage({ text: "Profile updated successfully! ✅", type: "success" });
        setIsEditing(false);
        // Update local state with saved data
        if (data.user) {
          setProfile(data.user.profile || {});
          if (user?.role === "student") {
            setRoleInfo(data.user.studentInfo || {});
          } else if (user?.role === "teacher") {
            setRoleInfo(data.user.teacherInfo || {});
          }
        }
      } else {
        setMessage({ text: "Failed to update profile: " + (data.error || "Unknown error"), type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Error updating profile: " + err.message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchFullProfile(); // Reset to original data
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border" style={{ color: "#3b82f6" }} role="status">
          <span className="visually-hidden">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4 mb-4" style={{ 
      background: "rgba(255, 255, 255, 0.98)",
      border: "1px solid #e5e7eb",
      borderRadius: "16px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
    }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0" style={{ color: "#1e40af" }}>
          👤 Profile Information
        </h4>
        {!isEditing ? (
          <button 
            className="btn btn-sm" 
            onClick={() => setIsEditing(true)}
            style={{ 
              backgroundColor: "#3b82f6",
              color: "#fff",
              border: "none",
              padding: "8px 16px",
              borderRadius: "8px",
              fontWeight: "500"
            }}
          >
            ✏️ Edit Profile
          </button>
        ) : (
          <div className="d-flex gap-2">
            <button 
              className="btn btn-sm" 
              onClick={handleSave}
              disabled={saving}
              style={{ 
                backgroundColor: "#10b981",
                color: "#fff",
                border: "none",
                padding: "8px 16px",
                borderRadius: "8px",
                fontWeight: "500"
              }}
            >
              {saving ? "Saving..." : "💾 Save"}
            </button>
            <button 
              className="btn btn-sm" 
              onClick={handleCancel}
              disabled={saving}
              style={{ 
                backgroundColor: "#64748b",
                color: "#fff",
                border: "none",
                padding: "8px 16px",
                borderRadius: "8px",
                fontWeight: "500"
              }}
            >
              ✖️ Cancel
            </button>
          </div>
        )}
      </div>

      {message.text && (
        <div 
          className={`alert ${message.type === "success" ? "alert-success" : "alert-danger"} mb-3`}
          style={{ borderRadius: "8px" }}
        >
          {message.text}
        </div>
      )}

      {/* Common Profile Fields */}
      <div className="mb-4">
        <h6 className="fw-bold mb-3" style={{ color: "#475569", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Personal Information
        </h6>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
              First Name
            </label>
            {isEditing ? (
              <input 
                type="text" 
                className="form-control" 
                value={profile.firstName || ""}
                onChange={(e) => handleProfileChange("firstName", e.target.value)}
                style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
              />
            ) : (
              <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                {profile.firstName || <span style={{ color: "#94a3b8" }}>Not set</span>}
              </div>
            )}
          </div>
          <div className="col-md-6">
            <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
              Last Name
            </label>
            {isEditing ? (
              <input 
                type="text" 
                className="form-control" 
                value={profile.lastName || ""}
                onChange={(e) => handleProfileChange("lastName", e.target.value)}
                style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
              />
            ) : (
              <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                {profile.lastName || <span style={{ color: "#94a3b8" }}>Not set</span>}
              </div>
            )}
          </div>
          <div className="col-md-6">
            <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
              Phone
            </label>
            {isEditing ? (
              <input 
                type="tel" 
                className="form-control" 
                value={profile.phone || ""}
                onChange={(e) => handleProfileChange("phone", e.target.value)}
                style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
              />
            ) : (
              <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                {profile.phone || <span style={{ color: "#94a3b8" }}>Not set</span>}
              </div>
            )}
          </div>
          <div className="col-md-6">
            <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
              Date of Birth
            </label>
            {isEditing ? (
              <input 
                type="date" 
                className="form-control" 
                value={profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : ""}
                onChange={(e) => handleProfileChange("dateOfBirth", e.target.value)}
                style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
              />
            ) : (
              <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                {profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : <span style={{ color: "#94a3b8" }}>Not set</span>}
              </div>
            )}
          </div>
          <div className="col-md-6">
            <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
              Gender
            </label>
            {isEditing ? (
              <select 
                className="form-select" 
                value={profile.gender || ""}
                onChange={(e) => handleProfileChange("gender", e.target.value)}
                style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
              >
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            ) : (
              <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b", textTransform: "capitalize" }}>
                {profile.gender || <span style={{ color: "#94a3b8" }}>Not set</span>}
              </div>
            )}
          </div>
          <div className="col-12">
            <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
              Bio
            </label>
            {isEditing ? (
              <textarea 
                className="form-control" 
                rows="3"
                value={profile.bio || ""}
                onChange={(e) => handleProfileChange("bio", e.target.value)}
                style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                placeholder="Tell us about yourself..."
              />
            ) : (
              <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                {profile.bio || <span style={{ color: "#94a3b8" }}>No bio added</span>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Student-Specific Fields */}
      {user?.role === "student" && (
        <div className="mb-3">
          <h6 className="fw-bold mb-3" style={{ color: "#475569", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Student Information
          </h6>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Grade
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-control" 
                  value={roleInfo.grade || ""}
                  onChange={(e) => handleRoleInfoChange("grade", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                  placeholder="e.g., 8th Grade"
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.grade || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                School
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-control" 
                  value={roleInfo.school || ""}
                  onChange={(e) => handleRoleInfoChange("school", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.school || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Parent Email
              </label>
              {isEditing ? (
                <input 
                  type="email" 
                  className="form-control" 
                  value={roleInfo.parentEmail || ""}
                  onChange={(e) => handleRoleInfoChange("parentEmail", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.parentEmail || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Parent Phone
              </label>
              {isEditing ? (
                <input 
                  type="tel" 
                  className="form-control" 
                  value={roleInfo.parentPhone || ""}
                  onChange={(e) => handleRoleInfoChange("parentPhone", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.parentPhone || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Preferred Difficulty
              </label>
              {isEditing ? (
                <select 
                  className="form-select" 
                  value={roleInfo.preferredDifficulty || ""}
                  onChange={(e) => handleRoleInfoChange("preferredDifficulty", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                >
                  <option value="">Select...</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b", textTransform: "capitalize" }}>
                  {roleInfo.preferredDifficulty || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-12">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Learning Goals
              </label>
              {isEditing ? (
                <textarea 
                  className="form-control" 
                  rows="2"
                  value={roleInfo.learningGoals || ""}
                  onChange={(e) => handleRoleInfoChange("learningGoals", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                  placeholder="What are your learning goals?"
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.learningGoals || <span style={{ color: "#94a3b8" }}>No goals set</span>}
                </div>
              )}
            </div>

            {/* Display-only stats for students */}
            {!isEditing && (
              <>
                <div className="col-md-4">
                  <div className="p-3 text-center" style={{ backgroundColor: "#eff6ff", borderRadius: "8px" }}>
                    <div style={{ fontSize: "1.5rem" }}>🏆</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Total Points</div>
                    <div className="fw-bold" style={{ color: "#1e40af", fontSize: "1.2rem" }}>
                      {roleInfo.totalPoints || 0}
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 text-center" style={{ backgroundColor: "#fef3c7", borderRadius: "8px" }}>
                    <div style={{ fontSize: "1.5rem" }}>🎖️</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Badges Earned</div>
                    <div className="fw-bold" style={{ color: "#92400e", fontSize: "1.2rem" }}>
                      {roleInfo.badges?.length || 0}
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 text-center" style={{ backgroundColor: "#dcfce7", borderRadius: "8px" }}>
                    <div style={{ fontSize: "1.5rem" }}>🔥</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Current Streak</div>
                    <div className="fw-bold" style={{ color: "#166534", fontSize: "1.2rem" }}>
                      {roleInfo.streak?.current || 0} days
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Teacher-Specific Fields */}
      {user?.role === "teacher" && (
        <div className="mb-3">
          <h6 className="fw-bold mb-3" style={{ color: "#475569", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Teacher Information
          </h6>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Subject
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-control" 
                  value={roleInfo.subject || ""}
                  onChange={(e) => handleRoleInfoChange("subject", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                  placeholder="e.g., Mathematics"
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.subject || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                School
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-control" 
                  value={roleInfo.school || ""}
                  onChange={(e) => handleRoleInfoChange("school", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.school || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Qualification
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-control" 
                  value={roleInfo.qualification || ""}
                  onChange={(e) => handleRoleInfoChange("qualification", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                  placeholder="e.g., M.Ed, B.Sc Math"
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.qualification || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Years of Experience
              </label>
              {isEditing ? (
                <input 
                  type="number" 
                  className="form-control" 
                  value={roleInfo.experience || ""}
                  onChange={(e) => handleRoleInfoChange("experience", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                  min="0"
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.experience ? `${roleInfo.experience} years` : <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                Department
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-control" 
                  value={roleInfo.department || ""}
                  onChange={(e) => handleRoleInfoChange("department", e.target.value)}
                  style={{ borderRadius: "8px", border: "1px solid #cbd5e0" }}
                />
              ) : (
                <div style={{ padding: "0.5rem 0.75rem", color: "#1e293b" }}>
                  {roleInfo.department || <span style={{ color: "#94a3b8" }}>Not set</span>}
                </div>
              )}
            </div>
            {!isEditing && roleInfo.classesTeaching && roleInfo.classesTeaching.length > 0 && (
              <div className="col-12">
                <label className="form-label" style={{ color: "#475569", fontSize: "0.85rem", fontWeight: "500" }}>
                  Classes Teaching
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {roleInfo.classesTeaching.map((className, idx) => (
                    <span 
                      key={idx}
                      className="badge"
                      style={{ 
                        backgroundColor: "#3b82f6",
                        color: "#fff",
                        padding: "6px 12px",
                        borderRadius: "6px",
                        fontSize: "0.85rem"
                      }}
                    >
                      {className}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
