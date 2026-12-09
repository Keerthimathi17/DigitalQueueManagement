
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Building2
} from "lucide-react";
import { apiRequest } from "../../services/api";

const AdminLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest("/auth/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem("queueflowToken", data.token);
      localStorage.setItem("queueflowRole", data.user.role);
      navigate("/admin-dashboard");
    } catch (error) {
      alert(error.message);
    }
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

          <span className="section-label">ADMINISTRATION PORTAL</span>

          <h1>
            Manage campus
            <br />
            <span>services with clarity.</span>
          </h1>

          <p>
            Monitor department queues, manage accounts and
            keep college services running smoothly from
            one central workspace.
          </p>

          <div className="auth-benefit">
            <span><ShieldCheck size={19} /></span>
            Secure access to administration controls.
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
            <Building2 size={25} />
          </div>

          <span className="section-label">ADMIN ACCESS</span>

          <h2>Administrator sign in</h2>

          <p className="auth-subtitle">
            Sign in using your authorised administrator credentials.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">

              <label htmlFor="admin-email">
                Admin email
              </label>

              <div className="input-wrapper">
                <Mail size={18} />

                <input
                  id="admin-email"
                  type="text"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your admin email"
                  required
                />
              </div>

            </div>

            <div className="form-group">

              <div className="password-label">
                <label htmlFor="admin-password">
                  Password
                </label>

                <a href="#forgot-password">
                  Forgot password?
                </a>
              </div>

              <div className="input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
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
              Access dashboard <ArrowRight size={18} />
            </button>

          </form>

          <div className="auth-role-links">
            <span>Looking for another portal?</span>

            <div>
              <Link to="/student-login">Student login</Link>
              <Link to="/staff-login">Staff login</Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminLogin;
