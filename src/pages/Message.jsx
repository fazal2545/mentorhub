import { useState, useEffect } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

const MessagePage = ({ mentor }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    if (user && mentor) {
      fetchMessages();
    }
  }, [user, mentor]);

  const fetchMessages = async () => {
    const res = await api.get("/message/conversation", {
      params: { user1: user.id, user2: mentor.id }
    });
    setMessages(res.data.messages);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    await api.post("/message/send", {
      senderId: user.id,
      receiverId: mentor.id,
      content: input
    });
    setInput("");
    fetchMessages();
  };

  return (
    <div className="message-page">
      <div className="message-header">
        <span style={{ fontSize: 24, fontWeight: 700 }}>{mentor.name}</span>
        <span style={{ color: '#94a3b8' }}>Mentor</span>
      </div>
      <div className="message-list">
        {messages.map((msg) => (
          <div key={msg._id} className={`message-item ${msg.sender === user.id ? 'sent' : 'received'}`}> 
            <div className="message-bubble">{msg.content}</div>
            <div className="message-meta">{new Date(msg.sentAt).toLocaleTimeString()}</div>
          </div>
        ))}
      </div>
      <div className="message-input-bar">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your message..."
          className="message-input"
        />
        <button className="send-btn" onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default MessagePage;
