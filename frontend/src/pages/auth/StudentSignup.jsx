
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  User,
  Mail,
  LockKeyhole,
  Phone,
  GraduationCap,
  IdCard
} from "lucide-react";

const StudentSignup = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    registerNumber: "",
    email: "",
    department: "",
    year: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiRequest("/auth/register/student", {
        method: "POST",
        body: JSON.stringify({
          name: formData.fullName,
          registerNumber: formData.registerNumber,
          email: formData.email,
          department: formData.department,
          year: formData.year,
          phone: formData.phone,
          password: formData.password
        })
      });
      localStorage.setItem("queueflowToken", data.token);
      localStorage.setItem("queueflowRole", data.user.role);
      navigate("/student-dashboard");
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-page">

      <div className="signup-header">
        <Link to="/" className="auth-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>

      <div className="signup-container">

        <div className="signup-heading">
          <div className="auth-icon">
            <GraduationCap size={25} />
          </div>

          <span className="section-label">STUDENT REGISTRATION</span>

          <h1>Create your account</h1>

          <p>
            Register once and manage your college service visits
            conveniently through QueueFlow.
          </p>
        </div>

        <form className="signup-form" onSubmit={handleSubmit}>

          <div className="signup-grid">

            <div className="form-group">
              <label>Full name</label>
              <div className="input-wrapper">
                <User size={18} />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Register number</label>
              <div className="input-wrapper">
                <IdCard size={18} />
                <input
                  type="text"
                  name="registerNumber"
                  placeholder="Enter register number"
                  value={formData.registerNumber}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>College email</label>
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter college email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Phone number</label>
              <div className="input-wrapper">
                <Phone size={18} />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="">Select department</option>
                <option value="EEE">Electrical and Electronics</option>
                <option value="ECE">Electronics and Communication</option>
                <option value="CSE">Computer Science</option>
                <option value="IT">Information Technology</option>
                <option value="MECH">Mechanical Engineering</option>
                <option value="CIVIL">Civil Engineering</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Year of study</label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
              >
                <option value="">Select year</option>
                <option value="1">First Year</option>
                <option value="2">Second Year</option>
                <option value="3">Third Year</option>
                <option value="4">Final Year</option>
              </select>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Confirm password</label>
              <div className="input-wrapper">
                <LockKeyhole size={18} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

          </div>

          <button type="submit" className="auth-submit signup-submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
            <ArrowRight size={18} />
          </button>

        </form>

        <p className="signup-login">
          Already registered?
          <Link to="/student-login"> Sign in</Link>
        </p>

      </div>

      <footer className="signup-footer">
        © 2026 QueueFlow. Making campus services simpler.
      </footer>

    </div>
  );
};

export default StudentSignup;
