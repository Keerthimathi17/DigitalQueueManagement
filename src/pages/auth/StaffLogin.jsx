
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  BriefcaseBusiness,
  ShieldCheck
} from "lucide-react";

const StaffLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Staff login authentication will be connected to the backend later.");
  };

  return (
    <div className="auth-page">

      {/* LEFT PANEL */}

      <div className="auth-left">

        <Link to="/" className="auth-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="auth-message">

          <span className="section-label">STAFF PORTAL</span>

          <h1>
            Your campus services,
            <br />
            <span>made simpler.</span>
          </h1>

          <p>
            Access college services without unnecessary
            waiting. Apply for tokens, monitor your queue
            position and manage your service visits.
          </p>

          <div className="auth-benefit">
            <span><ShieldCheck size={19} /></span>
            A simpler way to access campus services.
          </div>

        </div>

        <div className="auth-bottom">
          © 2026 QueueFlow. All rights reserved.
        </div>

      </div>

      {/* RIGHT PANEL */}

      <div className="auth-right">

        <div className="auth-form-container">

          <div className="auth-icon">
            <BriefcaseBusiness size={25} />
          </div>

          <span className="section-label">WELCOME BACK</span>

          <h2>Staff sign in</h2>

          <p className="auth-subtitle">
            Sign in using your registered staff credentials.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">

              <label htmlFor="staff-email">
                College email / Staff ID
              </label>

              <div className="input-wrapper">
                <Mail size={18} />

                <input
                  id="staff-email"
                  type="text"
                  placeholder="Enter your email or staff ID"
                  required
                />
              </div>

            </div>

            <div className="form-group">

              <div className="password-label">
                <label htmlFor="staff-password">
                  Password
                </label>

                <a href="#forgot-password">
                  Forgot password?
                </a>
              </div>

              <div className="input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>

              </div>

            </div>

            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <button type="submit" className="auth-submit">
              Sign in <ArrowRight size={18} />
            </button>

          </form>

          <div className="auth-role-links">
            <span>Accessing as someone else?</span>

            <div>
              <Link to="/student-login">Student login</Link>
              <Link to="/admin-login">Admin login</Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default StaffLogin;
