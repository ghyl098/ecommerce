import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, GoogleAuthProvider, FacebookAuthProvider, signInWithPopup } from "firebase/auth";
import { auth, db } from "../config/firebase";
import { doc, setDoc } from "firebase/firestore";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const googleProvider = new GoogleAuthProvider();
  const facebookProvider = new FacebookAuthProvider();

  // Friendly error messages
  const getFriendlyError = (code) => {
    switch (code) {
      case "auth/user-not-found":
        return "User not found.";
      case "auth/wrong-password":
        return "Incorrect password.";
      case "auth/invalid-email":
        return "Invalid email address.";
      default:
        return "Login failed. Please try again.";
    }
  };

  // Email + password login
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (err) {
      setError(getFriendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  // Social login
  const handleSocialLogin = async (provider, type) => {
    try {
      setLoading(true);
      setError("");
      const res = await signInWithPopup(auth, provider);
      const user = res.user;

      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          name: user.displayName || "",
          email: user.email,
          photo: user.photoURL || "",
          provider: type,
          createdAt: new Date(),
        },
        { merge: true }
      );

      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to your account</p>

        {error && <p style={styles.error}>{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        <button style={styles.primaryBtn} onClick={handleLogin} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div style={styles.divider}>
          <span>OR</span>
        </div>

        <button style={styles.googleBtn} onClick={() => handleSocialLogin(googleProvider, "google")}>
          <FcGoogle size={18} /> Continue with Google
        </button>

        <button style={styles.facebookBtn} onClick={() => handleSocialLogin(facebookProvider, "facebook")}>
          <FaFacebookF size={16} /> Continue with Facebook
        </button>

        <p style={styles.footerText}>
          Don’t have an account? <Link to="/register" style={styles.link}>Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

// Styles
const styles = {
  wrapper: { minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "#f8fafc" },
  card: { width: "380px", padding: "32px", borderRadius: "12px", background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.08)", textAlign: "center" },
  title: { marginBottom: "6px", fontSize: "22px", fontWeight: "600" },
  subtitle: { marginBottom: "22px", color: "#64748b", fontSize: "14px" },
  input: { width: "100%", padding: "12px", marginBottom: "14px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none", fontSize: "14px" },
  primaryBtn: { width: "100%", padding: "12px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  divider: { margin: "20px auto", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", color: "#94a3b8", fontSize: "12px" },
  googleBtn: { width: "100%", padding: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "14px", marginBottom: "10px" },
  facebookBtn: { width: "100%", padding: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", borderRadius: "8px", border: "none", background: "#1877F2", color: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "14px" },
  footerText: { marginTop: "18px", fontSize: "13px", color: "#475569" },
  link: { color: "#2563eb", cursor: "pointer", fontWeight: "500" },
  error: { color: "#dc2626", fontSize: "13px", marginBottom: "10px" },
};
