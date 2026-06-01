import React, { useState } from "react";
import axios from "axios";
import "../video-recorder.css";

const API_BASE = import.meta.env.VITE_API_URL || "";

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

const PasswordField = ({ placeholder, value, onChange, name }) => {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        type={show ? "text" : "password"}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="btn-fetch"
        style={{ padding: "12px", paddingRight: "44px", textTransform: "none", width: "100%", boxSizing: "border-box" }}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
          background: "none", border: "none", cursor: "pointer",
          color: "var(--color-text-muted)", display: "flex", alignItems: "center", padding: 0,
        }}
      >
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
};

/**
 * Shown immediately after login when requiresPasswordReset === true.
 * The modal cannot be dismissed — the user must set a new password before proceeding.
 */
const SetPasswordModal = ({ onSuccess, showToast }) => {
  const [fields, setFields]     = useState({ tempPassword: "", newPassword: "", confirmPassword: "" });
  const [isLoading, setLoading] = useState(false);
  const [error, setError]       = useState("");

  const handleChange = (e) => {
    setFields(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (fields.newPassword !== fields.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (fields.newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_BASE}/api/video/users/set-password`,
        {
          tempPassword:    fields.tempPassword,
          newPassword:     fields.newPassword,
          confirmPassword: fields.confirmPassword,
        },
        { withCredentials: true },
      );
      showToast("Password updated successfully! You can now use the app.");
      onSuccess();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update password. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    /* No backdrop click to close — intentional */
    <div className="auth-overlay fade-in" style={{ cursor: "default" }}>
      <div className="auth-container slide-up" style={{ maxWidth: "420px" }}>
        {/* No close button — user must complete this step */}

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          {/* Lock icon */}
          <div style={{
            width: "52px", height: "52px", borderRadius: "50%",
            background: "linear-gradient(135deg, hsl(195,85%,45%) 0%, hsl(186,80%,55%) 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 14px",
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
              fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: "700", color: "var(--color-text)" }}>
            Set New Password
          </h2>
          <p style={{ marginTop: "8px", fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: "1.5" }}>
            You logged in with a temporary password. Please set a permanent password to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--color-text-muted)", marginBottom: "6px" }}>
              Temporary Password (received via email)
            </label>
            <PasswordField
              name="tempPassword"
              placeholder="Enter temporary password"
              value={fields.tempPassword}
              onChange={handleChange}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--color-text-muted)", marginBottom: "6px" }}>
              New Password
            </label>
            <PasswordField
              name="newPassword"
              placeholder="Min. 6 characters"
              value={fields.newPassword}
              onChange={handleChange}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--color-text-muted)", marginBottom: "6px" }}>
              Confirm New Password
            </label>
            <PasswordField
              name="confirmPassword"
              placeholder="Repeat new password"
              value={fields.confirmPassword}
              onChange={handleChange}
            />
          </div>

          {error && (
            <p style={{
              margin: 0, padding: "10px 14px", borderRadius: "8px",
              background: "hsl(0,84%,97%)", border: "1px solid hsl(0,84%,85%)",
              color: "hsl(0,72%,45%)", fontSize: "0.875rem",
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-start"
            disabled={isLoading}
            style={{ marginTop: "6px", display: "flex", justifyContent: "center", alignItems: "center" }}
          >
            {isLoading ? (<><span className="spinner" />Updating...</>) : "Set New Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetPasswordModal;
