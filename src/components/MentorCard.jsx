import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/MentorCard.css"

const API_BASE = "http://localhost:5000"; // change if needed

export default function MentorCard({ mentor }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [loading, setLoading] = useState(false);

  const isUnavailable = mentor?.available === false;

  const handleViewProfile = () => {
    navigate(`/mentors/${mentor._id}`);
  };

  const handleRequestSession = async () => {
    if (isUnavailable) return;

    if (!preferredDate) {
      alert("Please select a preferred date/time.");
      return;
    }

    try {
      setLoading(true);

      // If you use JWT, include it like:
      // const token = localStorage.getItem("token");
      // headers: { Authorization: `Bearer ${token}` }

      const res = await axios.post(
        `${API_BASE}/api/sessions/request`,
        {
          mentorId: mentor._id,
          note,
          preferredDate,
        }
      );

      alert(res.data?.message || `Session request sent to ${mentor.name}!`);
      setOpen(false);
      setNote("");
      setPreferredDate("");
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          "Failed to request session. Check backend & console."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mentor-card">
      <div className="mentor-card-top">
        <img className="mentor-avatar" src={mentor.avatarUrl} alt={mentor.name} />
        <div className="mentor-meta">
          <h3 className="mentor-name">{mentor.name}</h3>
          <p className="mentor-title">{mentor.title}</p>
          <span className={`pill ${isUnavailable ? "pill-gray" : "pill-green"}`}>
            {isUnavailable ? "UNAVAILABLE" : "AVAILABLE"}
          </span>
        </div>
      </div>

      <div className="mentor-actions">
        <button
          className={`btn btn-primary ${isUnavailable ? "disabled" : ""}`}
          onClick={() => setOpen(true)}
          disabled={isUnavailable}
        >
          {isUnavailable ? "Currently Unavailable" : "Request Session"}
        </button>

        <button className="btn btn-secondary" onClick={handleViewProfile}>
          View Profile
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Request Session with {mentor.name}</h3>

            <label className="label">Preferred Date & Time</label>
            <input
              type="datetime-local"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="input"
            />

            <label className="label">Message / Note (optional)</label>
            <textarea
              className="textarea"
              rows="4"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain what you need help with..."
            />

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleRequestSession}
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
