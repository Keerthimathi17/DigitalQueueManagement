
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  GraduationCap,
  ShieldCheck
} from "lucide-react";
import { apiRequest } from "../../services/api";

const StudentLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest("/auth/student/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem("queueflowToken", data.token);
      localStorage.setItem("queueflowRole", data.user.role);
      navigate("/student-dashboard");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-left">

        <Link to="/" className="auth-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="auth-message">
          <span className="section-label">STUDENT PORTAL</span>

          <h1>
            Campus services,
            <br />
            <span>without the wait.</span>
          </h1>

          <p>
            Manage your college service visits from one place.
            Generate tokens, follow your queue and make better
            use of your time.
          </p>

          <div className="auth-benefit">
            <span><ShieldCheck size={19} /></span>
            Your campus access, all in one place.
          </div>
        </div>

        <div className="auth-bottom">
          © 2026 QueueFlow. All rights reserved.
        </div>

      </div>

      <div className="auth-right">

        <div className="auth-form-container">

          <div className="auth-icon">
            <GraduationCap size={25} />
          </div>

          <span className="section-label">WELCOME BACK</span>

          <h2>Student sign in</h2>

          <p className="auth-subtitle">
            Enter your college credentials to continue.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label htmlFor="student-email">
                College email or register number
              </label>

              <div className="input-wrapper">
                <Mail size={18} />

                <input
                  id="student-email"
                  type="text"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email or ID"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="password-label">
                <label htmlFor="student-password">
                  Password
                </label>

                <a href="#forgot-password">
                  Forgot password?
                </a>
              </div>

              <div className="input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="student-password"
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
              Sign in <ArrowRight size={18} />
            </button>

          </form>

          <p className="auth-register">
            Don't have an account?
            <Link to="/student-signup"> Create account</Link>
          </p>

          <div className="auth-role-links">
            <span>Accessing as someone else?</span>
            <div>
              <Link to="/staff-login">Staff login</Link>
              <Link to="/admin-login">Admin login</Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default StudentLogin;
