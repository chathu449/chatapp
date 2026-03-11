import React, { useEffect, useState } from "react";
import "./LeftSidebar.css";
import assets from "../../assets/assets";
import { useNavigate } from "react-router-dom";
import {
  arrayUnion,
  collection,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  updateDoc,
  getDoc,
  doc,
} from "firebase/firestore";
import { db, auth } from "../../config/firebase";
import { useAppContext } from "../../context/Appcontext";
import { toast } from "react-toastify";

const LeftSidebar = () => {
  const navigate = useNavigate();
  const {
    userData,
    chatData,
    chatUser,
    setChatUser,
    setMessagesId,
    messagesId,
    chatVisible,
    setChatVisible,
  } = useAppContext();

  const [user, setUser] = useState(null);
  const [showSearch, setShowSearch] = useState(false);

  // SEARCH USER
  const inputHandler = async (e) => {
    try {
      const input = e.target.value;
      if (!input) {
        setShowSearch(false);
        return;
      }

      const q = query(
        collection(db, "users"),
        where("username", "==", input.toLowerCase())
      );
      const querySnap = await getDocs(q);

      if (!querySnap.empty) {
        const foundUser = querySnap.docs[0].data();

        if (foundUser.id === userData.id) {
          setShowSearch(false);
          return;
        }

        const alreadyExists = chatData.some((chat) => chat.rId === foundUser.id);
        if (!alreadyExists) {
          setUser(foundUser);
          setShowSearch(true);
        } else {
          setShowSearch(false);
        }
      } else {
        setShowSearch(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // CREATE CHAT
  const addChat = async () => {
    try {
      const newMessageRef = doc(collection(db, "messages"));
      const now = Date.now(); // real timestamp for local state

      await setDoc(newMessageRef, {
        createdAt: serverTimestamp(),
        messages: [],
      });

      await updateDoc(doc(db, "chats", userData.id), {
        chatsData: arrayUnion({
          messageId: newMessageRef.id,
          lastMessage: "",
          rId: user.id,
          updatedAt: now,
          messageSeen: true,
        }),
      });

      await updateDoc(doc(db, "chats", user.id), {
        chatsData: arrayUnion({
          messageId: newMessageRef.id,
          lastMessage: "",
          rId: userData.id,
          updatedAt: now,
          messageSeen: false,
        }),
      });

      const uSnap = await getDoc(doc(db, "users", user.id));

      setChat({
        messageId: newMessageRef.id,
        lastMessage: "",
        rId: user.id,
        updatedAt: now,
        messageSeen: true,
        userData: uSnap.data(),
      });

      setShowSearch(false);
      setChatVisible(true);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // SELECT CHAT
  const setChat = async (item) => {
    try {
      setMessagesId(item.messageId);
      setChatUser(item);

      const userChatRef = doc(db, "chats", userData.id);
      const userChatsSnapshot = await getDoc(userChatRef);
      const userChatsData = userChatsSnapshot.data();

      const chatIndex = userChatsData.chatsData.findIndex(
        (c) => c.messageId === item.messageId
      );

      if (chatIndex >= 0) {
        userChatsData.chatsData[chatIndex].messageSeen = true;
        await updateDoc(userChatRef, {
          chatsData: userChatsData.chatsData,
        });
      }

      setChatVisible(true);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Only re-run when chatData changes — chatUser in deps caused infinite loop
  useEffect(() => {
    const updateChatUserData = async () => {
      if (!chatUser?.userData?.id) return;
      const userSnap = await getDoc(doc(db, "users", chatUser.userData.id));
      setChatUser((prev) => ({ ...prev, userData: userSnap.data() }));
    };

    updateChatUserData();
  }, [chatData]); // intentionally omitting chatUser to prevent infinite loop

  // LOGOUT
  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className={`ls ${chatVisible ? "hidden" : ""}`}>
      {/* TOP */}
      <div className="ls-top">
        <div className="ls-nav">
          <img src={assets.logo} className="logo" alt="logo" />
          <div className="menu">
            <img src={assets.menu_icon} alt="" />
            <div className="sub-menu">
              <p onClick={() => navigate("/profile")}>Edit Profile</p>
              <hr />
              <p onClick={handleLogout}>Logout</p>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="ls-search">
        <img src={assets.search_icon} alt="" />
        <input
          onChange={inputHandler}
          type="text"
          placeholder="Search here..."
        />
      </div>

      {/* CHAT LIST */}
      <div className="ls-list">
        {showSearch && user ? (
          <div onClick={addChat} className="friends add-user">
            <img src={user.avatar} alt="" />
            <p>{user.name}</p>
          </div>
        ) : (
          chatData.map((item) => (
            <div
              onClick={() => setChat(item)}
              key={item.messageId}
              className={`friends ${
                item.messageSeen || item.messageId === messagesId ? "" : "border"
              }`}
            >
              <img src={item.userData.avatar} alt="" />
              <div>
                <p>{item.userData.name}</p>
                <span>{item.lastMessage}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LeftSidebar;