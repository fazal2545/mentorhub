import React, { useEffect, useRef, useState } from "react";
import "../styles/chat-input.css";

const ChatInput = ({ onSend, onTyping, onStopTyping }) => {
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  // Auto-resize textarea height
  const autoResize = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 140) + "px"; // max height
  };

  useEffect(() => {
    autoResize();
  }, [message]);

  const startTyping = () => {
    if (!onTyping) return;
    if (isTypingRef.current) return; // avoid spam
    isTypingRef.current = true;
    onTyping();
  };

  const stopTyping = () => {
    if (!onStopTyping) return;
    if (!isTypingRef.current) return;
    isTypingRef.current = false;
    onStopTyping();
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setMessage(value);

    const hasText = value.trim().length > 0;

    if (hasText) {
      startTyping();

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 900);
    } else {
      // if user cleared the input, stop typing immediately
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      stopTyping();
    }
  };

  const handleSend = () => {
    const text = message.trim();
    if (!text) return;

    onSend?.(text);
    setMessage("");

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    stopTyping();

    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    // Enter -> send | Shift+Enter -> new line
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  return (
    <div className="chat-input-wrapper">
      <div className="chat-input-container">
        <button className="emoji-btn" type="button" title="Add emoji">
          😊
        </button>

        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder="Type a message..."
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={1000}
        />

        <div className="input-actions">
          <button className="attach-btn" type="button" title="Attach file">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!message.trim()}
            type="button"
            title="Send"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="input-info">
        <span className="hint">Enter to send • Shift+Enter new line</span>
        <span className="char-count">{message.length}/1000</span>
      </div>
    </div>
  );
};

export default ChatInput;
