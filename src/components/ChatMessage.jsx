import React from "react";

const ChatMessage = ({ msg, me }) => {
  // System message (user joined/left)
  if (msg.type === "system") {
    return (
      <div className="system-message">
        <span className="system-icon">ℹ️</span>
        <span className="system-text">{msg.text}</span>
        <span className="system-time">{msg.time}</span>
      </div>
    );
  }

  // Regular chat message
  const isMentor = msg.role === "mentor";

  return (
    <div className={`chat-message ${me ? "me" : "other"} ${isMentor ? "mentor-msg" : ""}`}>
      {!me && (
        <div className={`message-avatar ${isMentor ? "mentor-avatar" : ""}`}>
          {msg.user.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="message-content">
        {!me && (
          <div className="message-username">
            {msg.user}
            {isMentor && <span className="mentor-badge">MENTOR</span>}
          </div>
        )}
        <div className="message-bubble">
          <p className="message-text">{msg.text}</p>
          <span className="message-time">{msg.time}</span>
        </div>
      </div>

      {me && (
        <div className={`message-avatar me ${isMentor ? "mentor-avatar" : ""}`}>
          {msg.user.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
};

export default ChatMessage;