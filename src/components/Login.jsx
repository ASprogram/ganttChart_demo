import React from 'react';
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

const Login = () => {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error logging in: ", error);
      alert(`Failed to log in: ${error.message}\n\nPlease check your Firebase configuration in src/firebase.js`);
    }
  };

  return (
    <div className="login-container">
      <h2>Welcome to Gantt Chart</h2>
      <p>Please sign in to save your tasks.</p>
      <button onClick={handleLogin} className="btn-login">
        Sign in with Google
      </button>
    </div>
  );
};

export default Login;
