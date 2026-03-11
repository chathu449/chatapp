import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";
import {
  getFirestore,
  setDoc,
  doc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs
} from "firebase/firestore";
import { toast } from "react-toastify";

const firebaseConfig = {
  apiKey: "AIzaSyA5rQh1foXuFV-dECpcMtS06YcJxVIINKY",
  authDomain: "chat-app-gs-175da.firebaseapp.com",
  projectId: "chat-app-gs-175da",
  storageBucket: "chat-app-gs-175da.firebasestorage.app",
  messagingSenderId: "680087597414",
  appId: "1:680087597414:web:09d5b4586ff7928cc518a7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/**
 * Sign up a new user
 * @param {string} username - User's display name
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} - Firebase user object
 */
const signup = async (username, email, password) => {
  // Input validation
  if (!username || !email || !password) {
    toast.error("All fields are required");
    return;
  }

  if (password.length < 6) {
    toast.error("Password must be at least 6 characters");
    return;
  }

  try {
    // Create authentication user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const { uid } = userCredential.user;

    // Create user profile in Firestore
    await setDoc(doc(db, "users", uid), {
      uid,
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      displayName: username,
      avatar: "",
      bio: "Hey there! I'm using the chat app",
      lastSeen: serverTimestamp(),
      createdAt: serverTimestamp(),
      isOnline: true
    });

    // Initialize chats document for this user
    await setDoc(doc(db, "chats", uid), {
      chatData: [], // will store list of chats
      createdAt: serverTimestamp()
    });

    toast.success("Account created successfully!");
    return userCredential.user;
  } catch (error) {
    console.error("Signup error:", error);

    // User-friendly error messages
    const errorMessages = {
      'auth/email-already-in-use': 'Email is already registered',
      'auth/invalid-email': 'Invalid email address',
      'auth/weak-password': 'Password is too weak',
      'auth/network-request-failed': 'Network error. Check your connection'
    };

    const errorMessage = errorMessages[error.code] ||
      error.code?.split('/')[1]?.split('-').join(' ') ||
      'Signup failed. Please try again';

    toast.error(errorMessage);
    throw error;
  }
};

/**
 * Log in an existing user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} - Firebase user object
 */
const login = async (email, password) => {
  // Input validation
  if (!email || !password) {
    toast.error("Email and password are required");
    return;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // Update user's online status
    await setDoc(doc(db, "users", userCredential.user.uid), {
      lastSeen: serverTimestamp(),
      isOnline: true
    }, { merge: true });

    toast.success("Welcome back!");
    return userCredential.user;
  } catch (error) {
    console.error("Login error:", error);

    const errorMessages = {
      'auth/user-not-found': 'No account found with this email',
      'auth/wrong-password': 'Incorrect password',
      'auth/invalid-email': 'Invalid email address',
      'auth/too-many-requests': 'Too many failed attempts. Try again later',
      'auth/network-request-failed': 'Network error. Check your connection'
    };

    const errorMessage = errorMessages[error.code] ||
      'Login failed. Please try again';

    toast.error(errorMessage);
    throw error;
  }
};

/**
 * Log out the current user
 * @returns {Promise<void>}
 */
const logout = async () => {
  try {
    const currentUser = auth.currentUser;

    if (currentUser) {
      // Update user status before logout
      await setDoc(doc(db, "users", currentUser.uid), {
        lastSeen: serverTimestamp(),
        isOnline: false
      }, { merge: true });
    }

    await signOut(auth);
    toast.info("Logged out successfully");
  } catch (error) {
    console.error("Logout error:", error);
    toast.error("Failed to logout. Please try again");
    throw error;
  }
};

/**
 * Send password reset email
 * @param {string} email - User's email address
 * @returns {Promise<void>}
 */
const resetPass = async (email) => {
  if (!email) {
    toast.error("Please enter your email");
    return;
  }

  try {
    // Check if user exists (optional - Firebase will send email regardless,
    // but we avoid revealing existence by not showing error if not found)
    const userRef = collection(db, 'users');
    const q = query(userRef, where("email", "==", email));
    const querySnap = await getDocs(q);

    if (!querySnap.empty) {
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset email sent. Check your inbox.");
    } else {
      // For security, we might not want to reveal that the email doesn't exist
      // But we'll follow the original logic
      toast.error("Email not found");
    }
  } catch (error) {
    console.error("Reset password error:", error);
    toast.error(error.message);
  }
};

export {
  signup,
  login,
  logout,
  resetPass,
  auth,
  db
};