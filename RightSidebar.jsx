import React from "react";
import "./RightSidebar.css";
import assets from "../../assets/assets";
import { logout } from "../../config/firebase";
import { useAppContext } from "../../context/Appcontext";

const RightSidebar = () => {
  const { chatUser, messages } = useAppContext();

  // Recomputes on each render — no interval needed
  const isOnline =
    chatUser && Date.now() - chatUser.userData.lastSeen < 70000;

  const msgImages =
    messages?.filter((msg) => msg.image).map((msg) => msg.image) || [];

  if (!chatUser) {
    return (
      <div className="rs">
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <div className="rs">
      {/* User Profile */}
      <div className="rs-profile">
        <img src={chatUser.userData.avatar} alt="avatar" />
        <h3>
          {chatUser.userData.name}
          {isOnline && (
            <img src={assets.green_dot} className="dot" alt="online" />
          )}
        </h3>
        <p>{chatUser.userData.bio}</p>
      </div>

      <hr />

      {/* Media Section */}
      <div className="rs-media">
        <p>Media</p>
        <div className="media-images">
          {msgImages.map((url, index) => (
            <img
              key={index}
              src={url}
              alt="chat media"
              onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
            />
          ))}
        </div>
      </div>

      <button onClick={logout}>Logout</button>
    </div>
  );
};

export default RightSidebar;