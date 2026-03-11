import React, { useState } from "react";
import "./Login.css";
import assets from "../../assets/assets";
import { signup, login, resetPass } from "../../config/firebase";

function Login() {
  const [currState, setCurrState] = useState("Sign Up");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);

  // ✅ Clear fields when switching modes
  const switchMode = (mode) => {
    setCurrState(mode);
    setUserName("");
    setEmail("");
    setPassword("");
    setAgreed(false);
  };

  const onSubmitHandler = (event) => {
    event.preventDefault();
    if (currState === "Sign Up") {
      signup(userName, email, password);
    } else {
      login(email, password);
    }
  };

  // ✅ Guard against empty email before triggering reset
  const handleResetPass = () => {
    if (!email) {
      alert("Please enter your email address first.");
      return;
    }
    resetPass(email);
  };

  return (
    <div className="login">
      <img src={assets.logo_big} alt="logo" className="logo" />

      <form onSubmit={onSubmitHandler} className="login-form">
        <h2>{currState}</h2>

        {currState === "Sign Up" && (
          <input
            onChange={(e) => setUserName(e.target.value)}
            value={userName}
            type="text"
            className="form-input"
            placeholder="Username"
            required
          />
        )}

        <input
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          type="email"
          className="form-input"
          placeholder="Email address"
          required
        />

        <input
          onChange={(e) => setPassword(e.target.value)}
          value={password}
          type="password"
          className="form-input"
          placeholder="Password"
          required
        />

        {/* ✅ Disable button instead of alert if terms not agreed */}
        <button type="submit" disabled={!agreed}>
          {currState === "Sign Up" ? "Create Account" : "Login now"}
        </button>

        <div className="login-term">
          <input
            type="checkbox"
            checked={agreed}
            onChange={() => setAgreed(!agreed)}
          />
          <p>Agree to the terms of use & privacy policy.</p>
        </div>

        <div className="login-forgot">
          {currState === "Sign Up" ? (
            <p className="login-toggle">
              Already have an account?{" "}
              <span onClick={() => switchMode("Login")}>Click here</span>
            </p>
          ) : (
            <p className="login-toggle">
              Create an Account{" "}
              <span onClick={() => switchMode("Sign Up")}>Click here</span>
            </p>
          )}

          {currState === "Login" && (
            <p className="login-toggle">
              Forgot Password?{" "}
              {/* ✅ Guarded reset call */}
              <span onClick={handleResetPass}>Reset here</span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

export default Login;