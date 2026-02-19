import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api/api";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/profile.css";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { user } = useAuth();
  const isMentor = user?.role === "mentor" || user?.role === "Mentor";
  const username = user?.name || user?.email?.split("@")[0] || "User";

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [profileData, setProfileData] = useState({
    fullName: user?.name || "",
    role: user?.role === "mentor" ? "Mentor" : "Student",
    location: user?.location || "Colombo, Sri Lanka",
    phone: user?.phone || "+94 77 123 4567",
    bio: "",
    skills: [],
    interests: [],
    experience: [],
    education: [],
    qualifications: [], // For Mentors
    workExperience: [], // For Mentors
    projects: [],       // For Students
    certifications: [], // For Students
    socialLinks: { github: "", linkedin: "", twitter: "", portfolio: "" },
  });

  const [mentorStats, setMentorStats] = useState({
    sessions: 0,
    students: 0,
    rating: 0,
    completions: 0
  });

  const [notifications, setNotifications] = useState({
    unreadCount: 0,
    recentMessages: []
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchProfile();
      if (isMentor) {
        fetchNotifications();
      }
    }
  }, [user, isMentor]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/profile/me");
      if (res.data?.profile) {
        const p = res.data.profile;
        const m = res.data.mentor;
        setProfileData({
          fullName: p.fullName || user?.name || "",
          role: p.role === "mentor" ? "Mentor" : "Student",
          location: p.location || "Colombo, Sri Lanka",
          phone: p.phone || "+94 77 123 4567",
          bio: p.bio || "",
          skills: p.skills || m?.expertise || [],
          interests: p.interests || [],
          experience: p.experience || [],
          education: p.education || [],
          qualifications: m?.qualifications || [],
          workExperience: m?.workExperience || [],
          projects: p.projects || [],
          certifications: p.certifications || [],
          socialLinks: p.socialLinks || { github: "", linkedin: "", twitter: "", portfolio: "" },
        });

        if (m) {
          setMentorStats({
            sessions: m.totalSessions || 0,
            students: m.rating?.count || 0, // Simplified mapping
            rating: m.rating?.average || 0,
            completions: 100
          });
        }
      } else {
        // If no profile exists, initialize with user data
        setProfileData(prev => ({
          ...prev,
          fullName: user?.name || prev.fullName,
          role: user?.role === "mentor" ? "Mentor" : "Student",
          location: user?.location || prev.location,
          phone: user?.phone || prev.phone,
        }));
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      // Fallback to user data if fetching fails
      setProfileData(prev => ({
        ...prev,
        fullName: user?.name || prev.fullName,
        role: user?.role === "mentor" ? "Mentor" : "Student",
        location: user?.location || prev.location,
        phone: user?.phone || prev.phone,
      }));
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const [unreadRes, messagesRes] = await Promise.all([
        API.get("/notifications/unread-count"),
        API.get("/notifications/recent-messages?limit=5")
      ]);

      setNotifications({
        unreadCount: unreadRes.data.count || 0,
        recentMessages: messagesRes.data.messages || []
      });
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const stats = isMentor ? {
    sessions: 45,
    students: 12,
    rating: 4.9,
    completions: 98,
  } : {
    mentorSessions: 12,
    applications: 8,
    messages: 56,
    connectionsRate: 85,
  };

  const achievements = [
    { id: 1, title: "Early Adopter", icon: "🎯", date: "Jan 2024" },
    { id: 2, title: "Active Learner", icon: "📚", date: "Feb 2024" },
    { id: 3, title: "Community Star", icon: "⭐", date: "Mar 2024" },
  ];

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSkillAdd = (skill) => {
    if (skill.trim() && !profileData.skills.includes(skill.trim())) {
      setProfileData((prev) => ({
        ...prev,
        skills: [...prev.skills, skill.trim()],
      }));
    }
  };

  const handleSkillRemove = (skillToRemove) => {
    setProfileData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleQualificationAdd = () => {
    const degree = prompt("Enter Degree/Certification:");
    const institution = prompt("Enter Institution:");
    const year = prompt("Enter Year:");
    if (degree && institution && year) {
      setProfileData(prev => ({
        ...prev,
        qualifications: [...prev.qualifications, { degree, institution, year }]
      }));
    }
  };

  const handleWorkExperienceAdd = () => {
    const role = prompt("Enter Role:");
    const company = prompt("Enter Company:");
    const period = prompt("Enter Period (e.g. 2020 - Present):");
    const description = prompt("Enter Description:");
    if (role && company && period && description) {
      setProfileData(prev => ({
        ...prev,
        workExperience: [...prev.workExperience, { role, company, period, description }]
      }));
    }
  };

  const handleProjectAdd = () => {
    const title = prompt("Enter Project Title:");
    const description = prompt("Enter Project Description:");
    const link = prompt("Enter Project Link (URL):");
    const tech = prompt("Enter Tech Stack (comma separated):");
    if (title && description) {
      setProfileData(prev => ({
        ...prev,
        projects: [...prev.projects, {
          title,
          description,
          link: link || "",
          techStack: tech ? tech.split(",").map(s => s.trim()) : []
        }]
      }));
    }
  };

  const handleCertificationAdd = () => {
    const name = prompt("Enter Certification Name:");
    const issuer = prompt("Enter Issuer:");
    const date = prompt("Enter Date:");
    if (name && issuer && date) {
      setProfileData(prev => ({
        ...prev,
        certifications: [...prev.certifications, { name, issuer, date }]
      }));
    }
  };

  const handleSave = async () => {
    try {
      await API.put("/profile/me", profileData);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Failed to save profile");
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original data if needed
  };

  return (
    <div className="saas-layout">
      <Sidebar />

      <div className="saas-main profile-light">
        <Topbar />

        {/* ===== Profile Header ===== */}
        <section className="profile-header">
          <div className="profile-banner">
            <div className="banner-gradient"></div>
          </div>

          <div className="profile-header-content">
            <div className="profile-avatar-wrapper">
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
                alt="Profile"
                className="profile-avatar"
              />
              <button className="avatar-edit-btn" title="Change Avatar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </div>

            <div className="profile-main-info">
              <div className="profile-name-section">
                <h1>{isEditing ? profileData.fullName : (profileData.fullName || username)}</h1>
                <button
                  className="edit-profile-btn"
                  onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                >
                  {isEditing ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <polyline
                          points="20 6 9 17 4 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Save Changes
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Edit Profile
                    </>
                  )}
                </button>
                {isEditing && (
                  <button className="cancel-btn" onClick={handleCancel}>
                    Cancel
                  </button>
                )}
              </div>

              <p className="email">{user?.email}</p>

              <div className="badges">
                <span className="badge pro">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  PRO MEMBER
                </span>
                <span className="badge role">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  {profileData.role.toUpperCase()}
                </span>
              </div>

              <div className="profile-meta">
                <div className="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  <span>{profileData.location}</span>
                </div>
                <div className="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                  <span>{profileData.phone}</span>
                </div>
              </div>
            </div>

            {/* Notification Badge for Mentors */}
            {isMentor && notifications.unreadCount > 0 && (
              <div className="notification-badge-wrapper">
                <button
                  className="notification-badge-btn"
                  onClick={() => setActiveTab("messages")}
                  title={`${notifications.unreadCount} unread message${notifications.unreadCount > 1 ? 's' : ''}`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="badge-count">{notifications.unreadCount}</span>
                  New Student Messages
                </button>
              </div>
            )}
          </div>

          <div className="profile-stats-compact">
            <div className="stat-compact">
              <span className="stat-value">{isMentor ? mentorStats.sessions : stats.mentorSessions}</span>
              <span className="stat-label">Sessions</span>
            </div>
            <div className="stat-compact">
              <span className="stat-value">{isMentor ? mentorStats.students : stats.applications}</span>
              <span className="stat-label">{isMentor ? "Students" : "Applications"}</span>
            </div>
            <div className="stat-compact">
              <span className="stat-value">{isMentor ? mentorStats.rating : stats.connectionsRate + "%"}</span>
              <span className="stat-label">{isMentor ? "Rating" : "Response Rate"}</span>
            </div>
          </div>

        </section>

        {/* ===== Tabs Navigation ===== */}
        <section className="profile-tabs">
          <button
            className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            className={`tab-btn ${activeTab === "experience" ? "active" : ""}`}
            onClick={() => setActiveTab("experience")}
          >
            Experience
          </button>
          <button
            className={`tab-btn ${activeTab === "achievements" ? "active" : ""}`}
            onClick={() => setActiveTab("achievements")}
          >
            Achievements
          </button>
          {!isMentor && (
            <button
              className={`tab-btn ${activeTab === "portfolio" ? "active" : ""}`}
              onClick={() => setActiveTab("portfolio")}
            >
              Portfolio
            </button>
          )}
          <button
            className={`tab-btn ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            Settings
          </button>
          {isMentor && (
            <button
              className={`tab-btn ${activeTab === "messages" ? "active" : ""}`}
              onClick={() => setActiveTab("messages")}
            >
              Messages
              {notifications.unreadCount > 0 && (
                <span className="tab-badge">{notifications.unreadCount}</span>
              )}
            </button>
          )}
        </section>

        {/* ===== Tab Content ===== */}
        <section className="profile-content">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="profile-grid">
              {/* About Me */}
              <div className="profile-card">
                <h3>About Me</h3>
                {isEditing ? (
                  <textarea
                    className="about-textarea"
                    value={profileData.bio}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                    rows={5}
                  />
                ) : (
                  <p className="about-text">{profileData.bio}</p>
                )}
              </div>

              {/* Skills */}
              <div className="profile-card">
                <div className="card-header">
                  <h3>Skills & Expertise</h3>
                  {isEditing && (
                    <button
                      className="add-skill-btn"
                      onClick={() => {
                        const skill = prompt("Enter new skill:");
                        if (skill) handleSkillAdd(skill);
                      }}
                    >
                      + Add
                    </button>
                  )}
                </div>
                <div className="skills-grid">
                  {profileData.skills.map((skill, idx) => (
                    <span key={idx} className="skill-tag">
                      {skill}
                      {isEditing && (
                        <button
                          className="remove-skill"
                          onClick={() => handleSkillRemove(skill)}
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div className="profile-card">
                <h3>Interests</h3>
                <div className="interests-grid">
                  {profileData.interests.map((interest, idx) => (
                    <span key={idx} className="interest-tag">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats Card */}
              <div className="profile-card stats-card">
                <h3>Activity Stats</h3>
                <div className="stats-list">
                  <div className="stat-item">
                    <div className="stat-icon">💬</div>
                    <div className="stat-details">
                      <span className="stat-value">{stats.messages}</span>
                      <span className="stat-label">Messages Sent</span>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon">🎯</div>
                    <div className="stat-details">
                      <span className="stat-value">{stats.mentorSessions}</span>
                      <span className="stat-label">Mentor Sessions</span>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon">📄</div>
                    <div className="stat-details">
                      <span className="stat-value">{stats.applications}</span>
                      <span className="stat-label">Applications</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="profile-card">
                <h3>Connect With Me</h3>
                <div className="social-links">
                  {profileData.socialLinks.github && (
                    <a href={profileData.socialLinks.github} className="social-link" target="_blank" rel="noopener noreferrer">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                      </svg>
                      GitHub
                    </a>
                  )}
                  {profileData.socialLinks.linkedin && (
                    <a href={profileData.socialLinks.linkedin} className="social-link" target="_blank" rel="noopener noreferrer">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                      LinkedIn
                    </a>
                  )}
                  {profileData.socialLinks.twitter && (
                    <a href={profileData.socialLinks.twitter} className="social-link" target="_blank" rel="noopener noreferrer">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                      </svg>
                      Twitter
                    </a>
                  )}
                  {profileData.socialLinks.portfolio && (
                    <a href={profileData.socialLinks.portfolio} className="social-link" target="_blank" rel="noopener noreferrer">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <circle cx="12" cy="12" r="10" strokeWidth="2" />
                        <line x1="2" y1="12" x2="22" y2="12" strokeWidth="2" />
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" strokeWidth="2" />
                      </svg>
                      Portfolio
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* EXPERIENCE TAB */}
          {activeTab === "experience" && (
            <div className="profile-grid">
              {/* Mentors get structured experience, Students get generic */}
              {isMentor ? (
                <>
                  <div className="profile-card full-width">
                    <div className="card-header">
                      <h3>💼 Professional Journey</h3>
                      {isEditing && (
                        <button className="add-btn" onClick={handleWorkExperienceAdd}>+ Add Role</button>
                      )}
                    </div>
                    <div className="timeline">
                      {profileData.workExperience.map((exp, idx) => (
                        <div key={idx} className="timeline-item">
                          <div className="timeline-marker"></div>
                          <div className="timeline-content">
                            <div className="timeline-header">
                              <h4>{exp.role}</h4>
                              {isEditing && (
                                <button className="remove-item" onClick={() => {
                                  setProfileData(prev => ({
                                    ...prev,
                                    workExperience: prev.workExperience.filter((_, i) => i !== idx)
                                  }));
                                }}>×</button>
                              )}
                            </div>
                            <p className="timeline-company">{exp.company}</p>
                            <p className="timeline-period">{exp.period}</p>
                            <p className="timeline-description">{exp.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="profile-card full-width">
                    <div className="card-header">
                      <h3>🎓 Qualifications</h3>
                      {isEditing && (
                        <button className="add-btn" onClick={handleQualificationAdd}>+ Add Qualification</button>
                      )}
                    </div>
                    <div className="qual-grid-settings">
                      {profileData.qualifications.map((qual, idx) => (
                        <div key={idx} className="qual-badge-edit">
                          <div className="qual-info">
                            <strong>{qual.degree}</strong>
                            <span>{qual.institution} • {qual.year}</span>
                          </div>
                          {isEditing && (
                            <button className="remove-item" onClick={() => {
                              setProfileData(prev => ({
                                ...prev,
                                qualifications: prev.qualifications.filter((_, i) => i !== idx)
                              }));
                            }}>×</button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="profile-card full-width">
                    <h3>Work Experience</h3>
                    <div className="timeline">
                      {profileData.experience.map((exp) => (
                        <div key={exp.id} className="timeline-item">
                          <div className="timeline-marker"></div>
                          <div className="timeline-content">
                            <h4>{exp.title}</h4>
                            <p className="timeline-company">{exp.company}</p>
                            <p className="timeline-period">{exp.period}</p>
                            <p className="timeline-description">{exp.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="profile-card full-width">
                    <h3>Education</h3>
                    <div className="timeline">
                      {profileData.education.map((edu) => (
                        <div key={edu.id} className="timeline-item">
                          <div className="timeline-marker education"></div>
                          <div className="timeline-content">
                            <h4>{edu.degree}</h4>
                            <p className="timeline-company">{edu.institution}</p>
                            <p className="timeline-period">{edu.period}</p>
                            <p className="timeline-gpa">GPA: {edu.gpa}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ACHIEVEMENTS TAB */}
          {activeTab === "achievements" && (
            <div className="profile-grid">
              <div className="profile-card full-width">
                <h3>Achievements & Badges</h3>
                <div className="achievements-grid">
                  {achievements.map((achievement) => (
                    <div key={achievement.id} className="achievement-card">
                      <div className="achievement-icon">{achievement.icon}</div>
                      <h4>{achievement.title}</h4>
                      <p>{achievement.date}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PORTFOLIO TAB (Students) */}
          {activeTab === "portfolio" && !isMentor && (
            <div className="profile-grid">
              <div className="profile-card full-width">
                <div className="card-header">
                  <h3>🚀 Featured Projects</h3>
                  {isEditing && (
                    <button className="add-btn" onClick={handleProjectAdd}>+ Add Project</button>
                  )}
                </div>
                <div className="projects-list-edit">
                  {profileData.projects?.map((project, idx) => (
                    <div key={idx} className="project-card-edit">
                      <div className="project-header-edit">
                        <h4>{project.title}</h4>
                        {isEditing && (
                          <button
                            className="remove-item"
                            onClick={() => setProfileData(prev => ({
                              ...prev,
                              projects: prev.projects.filter((_, i) => i !== idx)
                            }))}
                          >
                            ×
                          </button>
                        )}
                      </div>
                      <p className="project-desc-edit">{project.description}</p>
                      <div className="project-meta-edit">
                        <div className="tech-stack-edit">
                          {project.techStack?.map((t, i) => (
                            <span key={i} className="tech-badge">{t}</span>
                          ))}
                        </div>
                        {project.link && (
                          <a href={project.link} target="_blank" rel="noopener noreferrer" className="proj-link">View Project →</a>
                        )}
                      </div>
                    </div>
                  ))}
                  {profileData.projects?.length === 0 && (
                    <p className="empty-message">No projects added yet. Click "Edit Profile" to showcase your work!</p>
                  )}
                </div>
              </div>

              <div className="profile-card full-width">
                <div className="card-header">
                  <h3>🏆 Certifications</h3>
                  {isEditing && (
                    <button className="add-btn" onClick={handleCertificationAdd}>+ Add Certification</button>
                  )}
                </div>
                <div className="qual-grid-settings">
                  {profileData.certifications?.map((cert, idx) => (
                    <div key={idx} className="qual-badge-edit">
                      <div className="qual-info">
                        <strong>{cert.name}</strong>
                        <span>{cert.issuer} • {cert.date}</span>
                      </div>
                      {isEditing && (
                        <button
                          className="remove-item"
                          onClick={() => setProfileData(prev => ({
                            ...prev,
                            certifications: prev.certifications.filter((_, i) => i !== idx)
                          }))}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  {profileData.certifications?.length === 0 && (
                    <p className="empty-message">No certifications added yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="profile-grid">
              <div className="profile-card full-width">
                <h3>Account Settings</h3>
                <div className="settings-section">
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Email Notifications</h4>
                      <p>Receive updates about your applications and messages</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Profile Visibility</h4>
                      <p>Make your profile visible to mentors and recruiters</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Marketing Emails</h4>
                      <p>Receive newsletters and promotional content</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="danger-zone">
                  <h4>Danger Zone</h4>
                  <button className="danger-btn">Delete Account</button>
                </div>
              </div>
            </div>
          )}

          {/* MESSAGES TAB (Mentors) */}
          {activeTab === "messages" && isMentor && (
            <div className="profile-grid">
              <div className="profile-card full-width">
                <div className="card-header">
                  <h3>💬 Student Messages</h3>
                  <span className="message-count">
                    {notifications.unreadCount} unread
                  </span>
                </div>

                {notifications.recentMessages.length > 0 ? (
                  <div className="messages-list">
                    {notifications.recentMessages.map((msg, idx) => (
                      <div
                        key={msg._id || idx}
                        className={`message-item ${!msg.read ? 'unread' : ''}`}
                      >
                        <div className="message-avatar">
                          <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.sender?.fullName || msg.sender?.name || 'User'}`}
                            alt={msg.sender?.fullName || msg.sender?.name || 'User'}
                          />
                        </div>
                        <div className="message-content">
                          <div className="message-header">
                            <strong>{msg.sender?.fullName || msg.sender?.name || 'Student'}</strong>
                            <span className="message-role">
                              {msg.sender?.role === 'student' ? '👨‍🎓 Student' : '👨‍💼 Mentor'}
                            </span>
                            <span className="message-time">
                              {new Date(msg.sentAt || msg.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="message-text">
                            {msg.text || msg.content || 'No message content'}
                          </p>
                          {!msg.read && (
                            <span className="unread-indicator">New</span>
                          )}
                        </div>
                        <button
                          className="view-message-btn"
                          onClick={() => navigate('/chat')}
                        >
                          Reply →
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p>No messages yet</p>
                    <span>Student messages will appear here</span>
                  </div>
                )}

                <div className="messages-footer">
                  <button
                    className="view-all-btn"
                    onClick={() => navigate('/chat')}
                  >
                    View All Messages in Chat
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div >
    </div >
  );
};

export default Profile;