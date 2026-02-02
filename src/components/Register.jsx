// src/components/Register.jsx
import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, db, GoogleAuthProvider, FacebookAuthProvider } from "../config/firebase";
import { doc, setDoc } from "firebase/firestore";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const googleProvider = new GoogleAuthProvider();
  const facebookProvider = new FacebookAuthProvider();

  // Convert Firebase error codes to user-friendly messages
  const getFriendlyError = (code) => {
    switch (code) {
      case "auth/email-already-in-use":
        return "This email is already registered.";
      case "auth/invalid-email":
        return "Invalid email address.";
      case "auth/weak-password":
        return "Password should be at least 6 characters.";
      default:
        return "Registration failed. Please try again.";
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Email & Password registration
  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await createUserWithEmailAndPassword(auth, form.email, form.password);

      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        name: form.name,
        email: res.user.email,
        provider: "email",
        createdAt: new Date(),
      });

      navigate("/"); // redirect after success
    } catch (err) {
      setError(getFriendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  // Social login (Google / Facebook)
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

      navigate("/"); // redirect after success
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Join us and start shopping</p>

        {error && <p style={styles.error}>{error}</p>}

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleInputChange}
          style={styles.input}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleInputChange}
          style={styles.input}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleInputChange}
          style={styles.input}
        />

        <button style={styles.primaryBtn} onClick={handleRegister} disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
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
          Already have an account? <Link to="/login" style={styles.link}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

// ----------------------- Styles -----------------------
const styles = {
  wrapper: { minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "#f8fafc" },
  card: { width: "380px", padding: "28px", borderRadius: "12px", background: "#fff", boxShadow: "0 20px 40px rgba(0,0,0,0.08)", textAlign: "center" },
  title: { marginBottom: "4px", fontSize: "22px", fontWeight: "600" },
  subtitle: { marginBottom: "20px", color: "#64748b", fontSize: "14px" },
  input: { width: "100%", height: "42px", padding: "0 12px", marginBottom: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none" },
  primaryBtn: { width: "100%", height: "44px", marginTop: "6px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "15px" },
  divider: { margin: "18px 0", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: "12px" },
  googleBtn: { width: "100%", height: "42px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "14px", marginBottom: "10px" },
  facebookBtn: { width: "100%", height: "42px", marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", borderRadius: "8px", border: "none", background: "#1877F2", color: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "14px" },
  footerText: { marginTop: "16px", fontSize: "13px", color: "#475569" },
  link: { color: "#2563eb", fontWeight: "500", textDecoration: "none" },
  error: { color: "#dc2626", fontSize: "13px", marginBottom: "10px" },
};
