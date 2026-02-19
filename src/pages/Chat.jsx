import React, { useEffect, useState, useRef, useContext } from "react";
import io from "socket.io-client";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";
import API from "../api/api";
import "../styles/chat.css";

const Chat = () => {
  const navigate = useNavigate();
  const { roomId } = useParams(); // Use this as the partnerId for DMs
  const { user, isDarkMode, toggleDarkMode } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [typing, setTyping] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [popoverUser, setPopoverUser] = useState(null);
  const [popoverPos, setPopoverPos] = useState({ x: 0, y: 0 });
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch Contacts (Mentors if Student, Students if Mentor)
  useEffect(() => {
    if (user) {
      fetchContacts();
    }
  }, [user]);

  const fetchContacts = async () => {
    try {
      if (user.role === 'student') {
        const res = await API.get("/mentorship/mentors");
        setContacts(res.data || []);
      } else {
        // As a mentor, we show students who are online or have interacted
        const students = onlineUsers.filter(u => u.role === 'student');
        setContacts(students);
      }
    } catch (err) {
      console.error("Error fetching contacts:", err);
    }
  };

  // Fetch Private History
  useEffect(() => {
    if (user) {
      if (roomId === "hub") {
        const hubId = "student_mentor_hub";
        API.get(`/chatroom/${hubId}/messages`)
          .then(res => {
            const history = res.data.map(m => ({
              user: m.senderName,
              userId: m.senderId,
              role: m.senderRole,
              text: m.text,
              time: new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              timestamp: m.timestamp
            }));
            setMessages(history);
          })
          .catch(() => setMessages([]));

        setSelectedContact({ name: "Student-Mentor Hub", isHub: true });
      } else if (roomId) {
        const privateRoomId = [user.id || user._id, roomId].sort().join("_");

        API.get(`/chatroom/${privateRoomId}/messages`)
          .then(res => {
            const history = res.data.map(m => ({
              user: m.senderName,
              userId: m.senderId,
              role: m.senderRole,
              text: m.text,
              time: new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              timestamp: m.timestamp
            }));
            setMessages(history);
          })
          .catch(() => setMessages([]));

        const partner = contacts.find(c => (c.userId || c._id) === roomId);
        setSelectedContact(partner);
      } else {
        setMessages([]);
        setSelectedContact(null);
      }
    }
  }, [roomId, user, contacts]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const newSocket = io("http://localhost:5000", {
      reconnection: true,
      auth: {
        token: localStorage.getItem("token"),
        userId: user?.id || user?._id,
        userName: user?.fullName || user?.name || user?.email?.split("@")[0],
      },
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      const targetRoomId = roomId === "hub"
        ? "student_mentor_hub"
        : (roomId ? [user.id || user._id, roomId].sort().join("_") : "lobby");

      newSocket.emit("join", {
        userId: user?.id || user?._id,
        userName: user?.fullName || user?.name || user?.email?.split("@")[0],
        role: user?.role || "student",
        roomId: targetRoomId
      });
    });

    newSocket.on("receive_message", (data) => {
      const currentRoom = roomId === "hub"
        ? "student_mentor_hub"
        : (roomId ? [user.id || user._id, roomId].sort().join("_") : "lobby");

      if (data.roomId === currentRoom) {
        setMessages((prev) => [...prev, data]);
      }
    });

    newSocket.on("user_list", (users) => {
      setOnlineUsers(users);
    });

    newSocket.on("user_typing", (data) => {
      setTyping(data.username);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => setTyping(""), 3000);
    });

    newSocket.on("user_stopped_typing", () => setTyping(""));

    setSocket(newSocket);

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      newSocket.disconnect();
    };
  }, [user, navigate, roomId]);

  const sendMessage = (text) => {
    if (!text.trim() || !socket || !roomId) return;
    const targetRoomId = roomId === "hub"
      ? "student_mentor_hub"
      : [user.id || user._id, roomId].sort().join("_");

    const msg = {
      user: user?.fullName || user?.name || user?.email?.split("@")[0],
      userId: user?.id || user?._id,
      role: user?.role || "student",
      text,
      roomId: targetRoomId,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      timestamp: Date.now(),
    };

    socket.emit("send_message", msg);
  };

  const handleTyping = () => {
    if (socket && roomId) {
      const targetRoomId = roomId === "hub"
        ? "student_mentor_hub"
        : [user.id || user._id, roomId].sort().join("_");
      socket.emit("typing", {
        username: user?.name,
        roomId: targetRoomId
      });
    }
  };

  const handleStopTyping = () => {
    if (socket && roomId) {
      const targetRoomId = roomId === "hub"
        ? "student_mentor_hub"
        : [user.id || user._id, roomId].sort().join("_");
      socket.emit("stop_typing", { roomId: targetRoomId });
    }
  };

  if (!socket || !isConnected) {
    return (
      <div className={`saas-layout ${isDarkMode ? "theme-dark" : "theme-light"}`}>
        <Sidebar />
        <div className="saas-main"><div className="chat-loading"><div className="spinner"></div></div></div>
      </div>
    );
  }

  return (
    <div className={`saas-layout ${isDarkMode ? "theme-dark" : "theme-light"}`} onClick={() => setPopoverUser(null)}>
      <Sidebar />
      <div className="saas-main chat-page private-messaging">
        <Topbar />

        <div className="chat-container premium-dm-layout" onClick={(e) => e.stopPropagation()}>
          {/* CONTACTS SIDEBAR */}
          <div className="chat-sidebar contacts-sidebar">
            <div className="sidebar-header-main">
              <h3>{user.role === 'mentor' ? 'My Students' : 'My Mentors'}</h3>
            </div>
            <div className="contact-list">
              {/* HUB LINK */}
              <div
                className={`contact-item hub-item ${roomId === "hub" ? "active" : ""}`}
                onClick={() => navigate("/chat/hub")}
              >
                <div className="contact-avatar">
                  <div className="hub-icon">🏢</div>
                </div>
                <div className="contact-info">
                  <span className="contact-name">Student-Mentor Hub</span>
                  <span className="contact-status">Public Lounge</span>
                </div>
              </div>

              <div className="sidebar-divider" style={{
                height: '1px',
                background: 'rgba(255,255,255,0.05)',
                margin: '8px 12px'
              }}></div>

              {contacts.length > 0 ? (
                contacts.map(c => (
                  <div
                    key={c._id || c.userId}
                    className={`contact-item ${roomId === (c._id || c.userId) ? "active" : ""}`}
                    onClick={() => navigate(`/chat/${c._id || c.userId}`)}
                  >
                    <div className="contact-avatar">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.name || c.fullName}`} alt="avatar" />
                      <span className={`status-pill ${onlineUsers.some(u => u.userId === (c._id || c.userId)) ? 'online' : 'offline'}`}></span>
                    </div>
                    <div className="contact-info">
                      <span className="contact-name">{c.name || c.fullName}</span>
                      <span className="contact-status">{onlineUsers.some(u => u.userId === (c._id || c.userId)) ? 'Available' : 'Seen 2h ago'}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-hint">No contacts found</p>
              )}
            </div>
          </div>

          {/* MAIN CHAT AREA */}
          <div className="chat-main-v2">
            {selectedContact ? (
              <>
                <div className="chat-header-dm">
                  <div className="partner-info">
                    <h3>{selectedContact.name || selectedContact.fullName}</h3>
                    <p>{selectedContact.isHub ? 'Shared Workspace' : (onlineUsers.some(u => u.userId === roomId) ? 'Online' : 'Offline')}</p>
                  </div>
                  <button className="theme-toggle-btn" onClick={toggleDarkMode}>
                    {isDarkMode ? "☀️ Light" : "🌙 Dark"}
                  </button>
                </div>
                <div className="chat-messages">
                  {messages.map((msg, index) => (
                    <ChatMessage key={index} msg={msg} me={msg.userId === (user?.id || user?._id)} />
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                {typing && <div className="typing-indicator-dm"><em>{typing} is typing...</em></div>}
                <ChatInput onSend={sendMessage} onTyping={handleTyping} onStopTyping={handleStopTyping} />
              </>
            ) : (
              <div className="empty-chat-dm">
                <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
                  <button className="theme-toggle-btn" onClick={toggleDarkMode}>
                    {isDarkMode ? "☀️ Light" : "🌙 Dark"}
                  </button>
                </div>
                <div className="welcome-hero">
                  <span className="hero-emoji">✉️</span>
                  <h3>Start a Consultation</h3>
                  <p>Select a {user.role === 'mentor' ? 'student' : 'mentor'} on the left to begin your private session.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
