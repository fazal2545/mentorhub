import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import api from '../api/api';
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/mentorship.css";

const Mentorship = () => {
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMentors = async () => {
      try {
        setLoading(true);
        const res = await api.get('/mentorship/mentors');
        setMentors(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching mentors:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMentors();
  }, []);

  const filters = ["all", "Available", "Busy"];

  const filteredMentors = mentors.filter((mentor) => {
    const mName = mentor.name || (mentor.user && (mentor.user.firstName + ' ' + mentor.user.lastName)) || "Mentor";
    const mRole = mentor.role || mentor.position || "";
    const mExpertise = mentor.expertise || [];

    const matchesSearch =
      mName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mExpertise.some((skill) =>
        skill.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const availability = (mentor.availability?.status || mentor.availability || "Available").toLowerCase();
    const matchesFilter =
      selectedFilter === "all" || availability === selectedFilter.toLowerCase();

    return matchesSearch && matchesFilter;
  });

  // ... (previous code)

  // New State for Requests
  const [myRequests, setMyRequests] = useState([]);
  const [viewingRequests, setViewingRequests] = useState(false);

  // Fetch My Requests
  const fetchMyRequests = async () => {
    try {
      const res = await api.get('/mentorship/my-requests');
      setMyRequests(res.data);
      setViewingRequests(true);
    } catch (err) {
      console.error("Error fetching requests:", err);
      // alert("Failed to fetch requests");
    }
  };

  const handleRequestSession = async (mentorId, mentorName) => {
    try {
      if (!mentorId) return;

      await api.post('/mentorship/request', {
        mentorId: mentorId,
        message: "I am interested in a mentorship session."
      });

      alert(`Session request sent to ${mentorName}!`);
      setShowProfileModal(false);
    } catch (err) {
      console.error("Request failed:", err);
      if (err.response && err.response.status === 409) {
        alert("You already have a pending request.");
      } else {
        alert("Failed to send request. Please try again.");
      }
    }
  };

  const handleMessageMentor = (mentor) => {
    const mId = mentor.user?._id || mentor.user || mentor._id;
    if (!mId) {
      alert("Unable to find mentor ID for chat.");
      return;
    }
    setShowProfileModal(false);
    navigate(`/chat/${mId}`);
  };

  if (loading) {
    return (
      <div className="saas-layout">
        <Sidebar />
        <div className="saas-main">
          <Topbar />
          <div className="loading-state" style={{ padding: '2rem', textAlign: 'center' }}>
            <div className="spinner"></div>
            <p>Loading expert mentors...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="saas-layout">
      <Sidebar />

      <div className="saas-main">
        <Topbar />

        <section className="mentorship-header">
          <div className="header-content">
            <h1>Find Your Perfect Mentor</h1>
            <p>Connect with experienced professionals and accelerate your career growth.</p>
          </div>

          <div className="mentorship-controls">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by name, role, or expertise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-buttons">
              <button
                className={`filter-btn ${!viewingRequests && selectedFilter === "all" ? "active" : ""}`}
                onClick={() => { setViewingRequests(false); setSelectedFilter("all"); }}
              >
                All Mentors
              </button>
              {filters.slice(1).map((filter) => (
                <button
                  key={filter}
                  className={`filter-btn ${!viewingRequests && selectedFilter === filter ? "active" : ""}`}
                  onClick={() => { setViewingRequests(false); setSelectedFilter(filter); }}
                >
                  {filter}
                </button>
              ))}
              <button
                className={`filter-btn ${viewingRequests ? "active" : ""}`}
                style={{ marginLeft: 'auto', borderColor: '#3b82f6', color: viewingRequests ? '#fff' : '#3b82f6', background: viewingRequests ? '#3b82f6' : 'transparent' }}
                onClick={fetchMyRequests}
              >
                My Requests
              </button>
            </div>
          </div>
        </section>

        {/* PROFILE MODAL */}
        {showProfileModal && selectedMentor && (
          <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
            <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowProfileModal(false)}>×</button>
              <div className="modal-body">
                <div className="modal-left">
                  <img
                    src={selectedMentor.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedMentor.name || 'Mentor'}`}
                    alt="Mentor"
                    className="mentor-avatar-large"
                  />
                </div>
                <div className="modal-right">
                  <h2>{selectedMentor.name || (selectedMentor.user && (selectedMentor.user.firstName + ' ' + selectedMentor.user.lastName)) || "Mentor"}</h2>
                  <p className="mentor-role">{selectedMentor.role || selectedMentor.position} • {selectedMentor.company}</p>

                  {/* Expertise & Other details ... handled by existing CSS code, assuming structure is same */}
                  <div className="modal-expertise">
                    <h4>Expertise</h4>
                    <div className="expertise-tags">
                      {(selectedMentor.expertise || []).map((skill, index) => (
                        <span key={index} className="skill-tag">{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button className="mentor-btn primary" onClick={() => handleRequestSession(selectedMentor._id, selectedMentor.name)}>
                      Request Session
                    </button>
                    <button className="mentor-btn secondary" onClick={() => handleMessageMentor(selectedMentor)}>
                      Message Mentor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT: EITHER REQUESTS OR MENTOR GRID */}
        {viewingRequests ? (
          <div className="requests-container">
            {myRequests.length === 0 ? (
              <div className="no-results">
                <h3>No requests sent yet</h3>
                <p>Find a mentor and request a session!</p>
              </div>
            ) : (
              <div className="mentor-grid">
                {myRequests.map(req => (
                  <div key={req._id} className="mentor-card" style={{ borderLeft: `4px solid ${req.status === 'approved' ? '#10b981' : req.status === 'rejected' ? '#ef4444' : '#f59e0b'}` }}>
                    <div className="mentor-info">
                      <h3>{req.mentorId?.name || "Mentor"}</h3>
                      <p className="mentor-role">{req.mentorId?.role} at {req.mentorId?.company}</p>
                      <div style={{ marginTop: '1rem' }}>
                        <span className={`status-badge ${req.status}`} style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase',
                          fontSize: '0.8rem',
                          background: req.status === 'approved' ? '#d1fae5' : req.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                          color: req.status === 'approved' ? '#065f46' : req.status === 'rejected' ? '#991b1b' : '#92400e'
                        }}>
                          {req.status}
                        </span>
                      </div>
                      <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#6b7280' }}>
                        Sent: {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <section className="mentor-grid">
            {filteredMentors.length > 0 ? (
              filteredMentors.map((mentor) => (
                <div key={mentor._id || mentor.user?._id} className="mentor-card">
                  <img
                    src={mentor.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.name || 'Mentor'}`}
                    alt="Mentor"
                    className="mentor-avatar"
                  />

                  <div className="mentor-info">
                    <h3>{mentor.name || (mentor.user && (mentor.user.firstName + ' ' + mentor.user.lastName))}</h3>
                    <p className="mentor-role">{mentor.role || mentor.position}</p>
                    <span className="mentor-company">{mentor.company}</span>

                    <div className="expertise-tags">
                      {(mentor.expertise || []).map((skill, index) => (
                        <span key={index} className="skill-tag">{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div className="mentor-actions">
                    <button
                      className="mentor-btn primary"
                      onClick={() => handleRequestSession(mentor._id, mentor.name)}
                    >
                      Request Session
                    </button>
                    <button
                      className="mentor-btn secondary"
                      onClick={() => {
                        setSelectedMentor(mentor);
                        setShowProfileModal(true);
                      }}
                    >
                      Profile
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-results">
                <h3>No mentors found</h3>
                <p>Try adjusting your search criteria</p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default Mentorship;