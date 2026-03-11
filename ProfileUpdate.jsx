import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { auth, db } from "../../config/firebase";
import upload from "../../lib/upload";
import { useAppContext } from "../../context/AppContextProvider"; // ✅ use hook
import assets from "../../assets/assets";
import "./ProfileUpdate.css";

const ProfileUpdate = () => {
  const navigate = useNavigate();
  const { setUserData } = useAppContext(); // ✅ cleaner

  const uidRef = useRef(""); // ✅ uid never changes, no need for state
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState(null);
  const [prevImage, setPrevImage] = useState("");
  const [loading, setLoading] = useState(false); // ✅ prevent double-submit

  const profileUpdate = async (event) => {
    event.preventDefault();

    if (!prevImage && !image) {
      toast.error("Please upload a profile picture");
      return;
    }

    setLoading(true);
    try {
      const docRef = doc(db, "users", uidRef.current);
      let avatarUrl = prevImage;

      if (image) {
        avatarUrl = await upload(image);
        setPrevImage(avatarUrl);
      }

      await updateDoc(docRef, { name, bio, avatar: avatarUrl });

      const snap = await getDoc(docRef);
      setUserData(snap.data());
      toast.success("Profile updated successfully!");
      navigate("/chat");
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false); // ✅ always re-enable button
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      uidRef.current = user.uid; // ✅ store without re-render
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setName(data.name || "");
        setBio(data.bio || "");
        setPrevImage(data.avatar || "");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // ✅ Revoke stale blob URL to prevent memory leaks
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!image) {
      setPreviewUrl(prevImage || assets.avatar_icon);
      return;
    }

    const url = URL.createObjectURL(image);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url); // ✅ cleanup on unmount or image change
  }, [image, prevImage]);

  return (
    <div className="profile">
      <div className="profile-container">
        <form onSubmit={profileUpdate}>
          <h3>Profile Details</h3>

          <label htmlFor="avatar" className="avatar-upload">
            <input
              type="file"
              id="avatar"
              accept=".png,.jpg,.jpeg"
              hidden
              onChange={(e) => setImage(e.target.files[0])}
            />
            <img src={previewUrl} alt="avatar preview" />
            <span>Upload profile image</span>
          </label>

          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <textarea
            placeholder="Write profile bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            required
          />

          {/* ✅ Disabled and labelled during upload */}
          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </form>

        <div className="profile-preview">
          <img src={previewUrl} alt="profile preview" className="profile-pic" />
        </div>
      </div>
    </div>
  );
};

export default ProfileUpdate;