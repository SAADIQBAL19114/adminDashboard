import React, { useState, useEffect } from "react";
import axios from "axios";
import "../video-recorder.css";

const API_BASE = import.meta.env.VITE_API_URL || "";

// Inline SVG eye icons — no external dependency needed
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const PasswordInput = ({ name, placeholder, onChange, required, value }) => {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        type={show ? "text" : "password"}
        name={name}
        placeholder={placeholder}
        onChange={onChange}
        required={required}
        value={value}
        className="btn-fetch"
        style={{ padding: "12px", paddingRight: "44px", textTransform: "none", width: "100%", boxSizing: "border-box" }}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        style={{
          position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
          background: "none", border: "none", cursor: "pointer",
          color: "var(--color-text-muted)", display: "flex", alignItems: "center",
          padding: 0,
        }}
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
};

const AuthModal = ({ isOpen, onClose, onAuthSuccess, showToast }) => {
  const [isLoading, setIsLoading]   = useState(false);
  const [isLogin, setIsLogin]       = useState(true);
  const [showForgot, setShowForgot] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [formData, setFormData]     = useState({
    firstName: "", lastName: "", email: "", password: "", dob: "", gender: "",
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/config`)
      .then(r => r.json())
      .then(d => { if (d.adminEmail) setAdminEmail(d.adminEmail); })
      .catch(() => {});
  }, []);

  if (!isOpen) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const validateForm = () => {
    const nameRegex = /^[A-Za-z]+$/;
    if (!nameRegex.test(formData.firstName)) { showToast("First Name must contain only alphabets (A-Z)."); return false; }
    if (!nameRegex.test(formData.lastName))  { showToast("Last Name must contain only alphabets (A-Z)."); return false; }
    const selectedDate = new Date(formData.dob);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate > today) { showToast("Date of birth cannot be in the future."); return false; }
    if (formData.password.length < 6) { showToast("Password must be at least 6 characters long."); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && !validateForm()) return;
    setIsLoading(true);

    const endpoint  = isLogin ? "/login" : "/signup";
    const startTime = Date.now();

    try {
      const res      = await axios.post(`${API_BASE}/api/video/users${endpoint}`, formData, { timeout: 5000 });
      const userData = res.data.user;

      const elapsed   = Date.now() - startTime;
      const remaining = Math.max(0, 1500 - elapsed);
      await new Promise(resolve => setTimeout(resolve, remaining));

      localStorage.setItem("user", JSON.stringify(userData));
      onAuthSuccess(userData);

      if (isLogin) {
        showToast(`Welcome back, ${userData.firstName}! You logged in successfully.`);
      } else {
        showToast("Account created! You signed up successfully.");
      }

      onClose();
    } catch (err) {
      const errorMsg = err.response?.data?.message
        || (err.request ? "Server is not available. Please check your internet connection." : err.message)
        || "Authentication failed";
      showToast(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(v => !v);
    setShowForgot(false);
  };

  return (
    <div className="auth-overlay fade-in">
      <div className="auth-container slide-up">
        <button className="close-btn" onClick={onClose} style={{ top: "15px", right: "15px" }}>✖</button>

        <h2 className="glow" style={{ marginBottom: "25px" }}>
          {isLogin ? "Login" : "Sign Up"}
        </h2>

        <form onSubmit={handleSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "15px" }}>
          {!isLogin && (
            <>
              <input
                type="text" name="firstName" placeholder="First Name"
                onChange={handleChange} required className="btn-fetch"
                style={{ padding: "12px", textTransform: "none" }}
              />
              <input
                type="text" name="lastName" placeholder="Last Name"
                onChange={handleChange} required className="btn-fetch"
                style={{ padding: "12px", textTransform: "none" }}
              />
              <input
                type="text" name="dob" placeholder="Date of Birth"
                onFocus={e => (e.target.type = "date")}
                onBlur={e => { if (!e.target.value) e.target.type = "text"; }}
                onChange={handleChange} required className="btn-fetch"
                style={{ padding: "12px", textTransform: "none" }}
              />
              <select
                name="gender" onChange={handleChange} required className="btn-fetch"
                style={{ padding: "12px", background: "var(--color-card-bg)", color: "var(--color-text)" }}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </>
          )}

          <input
            type="email" name="email" placeholder="Email Address"
            onChange={handleChange} required className="btn-fetch"
            style={{ padding: "12px", textTransform: "none" }}
          />

          <PasswordInput
            name="password"
            placeholder="Password"
            onChange={handleChange}
            required
            value={formData.password}
          />

          {/* Forgot password — login view only */}
          {isLogin && (
            <div style={{ textAlign: "right", marginTop: "-8px" }}>
              <button
                type="button"
                onClick={() => setShowForgot(v => !v)}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "var(--color-accent-primary)", fontSize: "0.85rem",
                  textDecoration: "underline", padding: 0,
                }}
              >
                Forgot password?
              </button>
            </div>
          )}

          {/* Forgot-password info box */}
          {showForgot && (
            <div style={{
              background: "hsl(210,40%,96%)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              padding: "14px 16px",
              fontSize: "0.875rem",
              color: "var(--color-text)",
              lineHeight: "1.5",
            }}>
              <strong style={{ display: "block", marginBottom: "6px" }}>Password reset</strong>
              Send an email to{" "}
              <a
                href={adminEmail ? `mailto:${adminEmail}?subject=Password Reset Request` : undefined}
                style={{ color: "var(--color-accent-primary)", fontWeight: "600" }}
              >
                {adminEmail || "the administrator"}
              </a>{" "}
              with your registered email address and request a temporary password. Once you
              receive it, log in with that temporary password and you will be prompted to set
              a new one.
            </div>
          )}

          <button
            type="submit" className="btn btn-start" disabled={isLoading}
            style={{ marginTop: "10px", display: "flex", justifyContent: "center", alignItems: "center" }}
          >
            {isLoading ? (<><span className="spinner" />Processing...</>) : isLogin ? "Login" : "Register"}
          </button>
        </form>

        <p style={{ marginTop: "20px", fontSize: "0.95rem" }}>
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <span
            onClick={switchMode}
            style={{ color: "var(--color-accent-primary)", cursor: "pointer", fontWeight: "bold", textDecoration: "underline" }}
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
