import React from "react";
import "./Chat.css";

import LeftSidebar from "../../components/LeftSidebar/LeftSidebar";
import ChatBox from "../../components/ChatBox/ChatBox";
import RightSidebar from "../../components/RightSidebar/RightSidebar";

import { useAppContext } from "../../context/AppContextProvider"; // ✅ use the hook

const Chat = () => {
  const { chatData, userData } = useAppContext(); // ✅ cleaner than useContext(AppContext)

  const loading = !(chatData && userData);

  return (
    <div className="chat">
      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <div className="chat-container">
          <LeftSidebar />
          <ChatBox />
          <RightSidebar />
        </div>
      )}
    </div>
  );
};

export default Chat;