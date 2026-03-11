import React, { useEffect, useRef } from "react";
import "./ChatBox.css";
import assets from "../../assets/assets";
import { useAppContext } from "../../context/Appcontext";

const ChatBox = () => {
  const { chatUser, messages } = useAppContext();
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Recomputes on each render — no interval needed
  const isOnline =
    chatUser && Date.now() - chatUser.userData.lastSeen <= 70000;

  const msgImages =
    messages?.filter((msg) => msg.image).map((msg) => msg.image) || [];

  if (!chatUser) {
    return (
      <div className="chatbox">
        <p>Select a user to start chatting</p>
      </div>
    );
  }

  return (
    <div className="chatbox">
      {/* Header */}
      <div className="chat-header">
        <img src={chatUser.userData.avatar} alt="avatar" />
        <h3>
          {chatUser.userData.name}
          {isOnline && (
            <img className="dot" src={assets.green_dot} alt="online" />
          )}
        </h3>
      </div>

      <hr />

      {/* Messages */}
      <div className="chat-messages">
        {(messages ?? []).map((msg) => (
          <div key={msg.id ?? msg.createdAt} className="message">
            {msg.text && <p>{msg.text}</p>}
            {msg.image && (
              <img src={msg.image} alt="chat" className="chat-image" />
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <hr />

      {/* Media */}
      <div className="chat-media">
        <p>Shared Media</p>
        <div className="media-images">
          {msgImages.map((url, index) => (
            <img
              key={index}
              src={url}
              alt="media"
              onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatBox;