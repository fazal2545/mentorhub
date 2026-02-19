import { useMemo, useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/profile.css";

export default function Profile() {
  const { user: authUser } = useAuth();
  
  // Initialize with auth user data or demo data
  const [user, setUser] = useState({
    fullName: authUser?.name || "Jamaldeen Fesal",
    role: authUser?.role || "Student",
    email: authUser?.email || "jamaldeen@example.com",
    location: authUser?.location || "Kurunegala, Sri Lanka",
    bio: authUser?.bio || "Full-stack developer (React, Django, PostgreSQL). Interested in mentorship, internships, and building real-world projects.",
    avatar: authUser?.avatar || ""
  });

  const [skills, setSkills] = useState([
    "React",
    "Node.js",
    "Django",
    "PostgreSQL",
    "REST APIs",
    "UI/UX",
  ]);

  const stats = useMemo(
    () => [
      { label: "Connections", value: 28 },
      { label: "Mentorships", value: 6 },
      { label: "Applications", value: 14 },
      { label: "Messages", value: 92 },
    ],
    []
  );

  const activity = useMemo(
    () => [
      { title: "Updated profile bio", time: "2 hours ago" },
      { title: "Applied to 'Frontend Intern' role", time: "Yesterday" },
      { title: "Completed 'React Hooks' course", time: "3 days ago" },
      { title: "Messaged Mentor: 'UI Roadmap'", time: "1 week ago" },
    ],
    []
  );

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);

  const startEdit = () => {
    setDraft(user);
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraft(user);
    setEditing(false);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    setUser(draft);
    setEditing(false);
  };

  const addSkill = (e) => {
    e.preventDefault();
    const input = e.currentTarget.elements.skill;
    const skill = input.value.trim();
    if (!skill) return;
    if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return;

    setSkills((prev) => [skill, ...prev]);
    input.value = "";
  };

  const removeSkill = (skill) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  return (
    <div className="profile-page">
      {/* Header */}
      <section className="profile-hero">
        <div className="hero-left">
          <img className="avatar" src={user.avatar} alt="Profile avatar" />
          <div className="hero-text">
            <h1 className="name">{user.fullName}</h1>
            <p className="meta">
              <span className="pill">{user.role}</span>
              <span className="dot" />
              <span className="muted">{user.location}</span>
            </p>
            <p className="bio">{user.bio}</p>

            <div className="hero-actions">
              {!editing ? (
                <button className="btn primary" onClick={startEdit}>
                  ✏️ Edit Profile
                </button>
              ) : (
                <>
                  <button className="btn primary" type="submit" form="profileForm">
                    ✅ Save
                  </button>
                  <button className="btn ghost" onClick={cancelEdit}>
                    ✖ Cancel
                  </button>
                </>
              )}
              <button className="btn ghost">🔗 Share</button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="stats">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Grid */}
      <div className="profile-grid">
        {/* About / Form */}
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Profile Details</h2>
            <p className="card-subtitle">Manage your personal information.</p>
          </div>

          <form id="profileForm" className="form" onSubmit={saveEdit}>
            <div className="form-row">
              <div className="field">
                <label>Full Name</label>
                <input
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  disabled={!editing}
                />
              </div>

              <div className="field">
                <label>Role</label>
                <select
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  disabled={!editing}
                >
                  <option>Student</option>
                  <option>Job Seeker</option>
                  <option>Mentor</option>
                  <option>Admin</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  disabled={!editing}
                />
              </div>

              <div className="field">
                <label>Location</label>
                <input
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  disabled={!editing}
                />
              </div>
            </div>

            <div className="field">
              <label>Bio</label>
              <textarea
                rows={4}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                disabled={!editing}
              />
            </div>

            {editing && (
              <div className="form-actions">
                <button className="btn primary" type="submit">
                  ✅ Save Changes
                </button>
                <button className="btn ghost" type="button" onClick={cancelEdit}>
                  ✖ Cancel
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Skills */}
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Skills</h2>
            <p className="card-subtitle">Add your skills to get better recommendations.</p>
          </div>

          <form className="skill-form" onSubmit={addSkill}>
            <input name="skill" placeholder="Add a skill (e.g., TypeScript)" />
            <button className="btn primary" type="submit">
              + Add
            </button>
          </form>

          <div className="chips">
            {skills.map((s) => (
              <button
                key={s}
                className="chip"
                type="button"
                title="Remove"
                onClick={() => removeSkill(s)}
              >
                {s} <span className="x">×</span>
              </button>
            ))}
          </div>

          <div className="hint">
            Tip: Click a skill chip to remove it.
          </div>
        </section>

        {/* Activity */}
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Recent Activity</h2>
            <p className="card-subtitle">Your latest actions in MentorHub.</p>
          </div>

          <ul className="activity">
            {activity.map((a, idx) => (
              <li key={idx} className="activity-item">
                <div className="activity-dot" />
                <div className="activity-text">
                  <div className="activity-title">{a.title}</div>
                  <div className="activity-time">{a.time}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Quick Links */}
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Quick Links</h2>
            <p className="card-subtitle">Fast actions for your account.</p>
          </div>

          <div className="quick">
            <button className="quick-btn">🎓 Find Mentors</button>
            <button className="quick-btn">💼 Browse Internships</button>
            <button className="quick-btn">📄 My Applications</button>
            <button className="quick-btn danger">🔒 Change Password</button>
          </div>
        </section>
      </div>
    </div>
  );
}
