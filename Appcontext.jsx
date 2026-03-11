import { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../config/firebase";
import { useNavigate } from "react-router-dom";

export const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

const AppContextProvider = ({ children }) => {
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [chatData, setChatData] = useState([]);
  const [messagesId, setMessagesId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatUser, setChatUser] = useState(null);
  const [chatVisible, setChatVisible] = useState(false);

  const loadUserData = async (uid) => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      const fetchedUserData = userSnap.data();

      setUserData(fetchedUserData);
      await updateDoc(userRef, { lastSeen: Date.now() });

      if (fetchedUserData?.avatar && fetchedUserData?.name) {
        navigate("/chat");
      } else {
        navigate("/profile");
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  // ✅ Auto-load user on auth state change (handles page refresh)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        loadUserData(user.uid);
      } else {
        setUserData(null);
        navigate("/");
      }
    });
    return () => unsubscribe();
  }, []);

  // ✅ Update lastSeen every minute
  useEffect(() => {
    if (!userData?.id) return;

    const userRef = doc(db, "users", userData.id);
    const interval = setInterval(() => {
      if (auth.currentUser) {
        updateDoc(userRef, { lastSeen: Date.now() }).catch(console.error);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [userData]);

  // ✅ Listen for real-time chat list updates
  useEffect(() => {
    if (!userData?.id) return;

    const userRef = doc(db, "users", userData.id);

    const unsubscribe = onSnapshot(userRef, async (snapshot) => {
      try {
        const chatItems = snapshot.data()?.chatData || [];

        const enrichedChats = await Promise.all(
          chatItems.map(async (item) => {
            const otherUserSnap = await getDoc(doc(db, "users", item.rId));
            return { ...item, userData: otherUserSnap.data() };
          })
        );

        setChatData(enrichedChats.sort((a, b) => b.updatedAt - a.updatedAt));
      } catch (error) {
        console.error("Error updating chat list:", error);
      }
    });

    return () => unsubscribe();
  }, [userData]);

  const value = {
    userData, setUserData,
    chatData, setChatData,
    loadUserData,
    messages, setMessages,
    messagesId, setMessagesId,
    chatUser, setChatUser,
    chatVisible, setChatVisible,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;