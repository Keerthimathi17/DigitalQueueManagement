
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Ticket,
  Wallet,
  GraduationCap,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock3,
  CalendarDays,
  FileText,
  RotateCcw
} from "lucide-react";

const GenerateToken = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    department: "",
    service: "",
    purpose: "",
    visitDate: ""
  });

  const [generatedToken, setGeneratedToken] = useState(null);

  // Available college departments and services
  const departments = [
    {
      name: "Accounts",
      icon: Wallet,
      services: [
        "Fee Payment",
        "Fee Receipt",
        "Scholarship Enquiry",
        "Account Enquiry"
      ]
    },
    {
      name: "Examination Cell",
      icon: GraduationCap,
      services: [
        "Certificate Request",
        "Exam Enquiry",
        "Marksheet Collection",
        "Revaluation Enquiry"
      ]
    },
    {
      name: "Library",
      icon: BookOpen,
      services: [
        "Book Issue",
        "Book Return",
        "Library Clearance",
        "Membership Enquiry"
      ]
    },
    {
      name: "Administration",
      icon: Building2,
      services: [
        "Bonafide Certificate",
        "ID Card Request",
        "General Enquiry",
        "Document Verification"
      ]
    }
  ];

  // Find the selected department
  const selectedDepartment = departments.find(
    (dept) => dept.name === formData.department
  );

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "department" ? { service: "" } : {})
    }));
  };

  // Handle department selection
  const handleDepartmentSelect = (departmentName) => {
    setFormData((previous) => ({
      ...previous,
      department: departmentName,
      service: ""
    }));
  };

  // Generate sample token
  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.department ||
      !formData.service ||
      !formData.purpose.trim() ||
      !formData.visitDate
    ) {
      alert("Please complete all the required fields.");
      return;
    }

    const tokenNumber = Math.floor(100 + Math.random() * 900);

    const token = {
      number: `QF${tokenNumber}`,
      department: formData.department,
      service: formData.service,
      purpose: formData.purpose,
      date: formData.visitDate,
      status: "Pending confirmation"
    };

    setGeneratedToken(token);
  };

  // Apply for another token
  const handleReset = () => {
    setGeneratedToken(null);

    setFormData({
      department: "",
      service: "",
      purpose: "",
      visitDate: ""
    });
  };

  // Navigate to token details
  const handleViewDetails = () => {
    navigate("/token-details", {
      state: {
        token: generatedToken
      }
    });
  };

  // Today's date for date validation
  const today = new Date().toLocaleDateString("en-CA");

  // =====================================
  // TOKEN CONFIRMATION SCREEN
  // =====================================

  if (generatedToken) {
    return (
      <div className="token-page">

        <header className="token-header">
          <Link to="/student-dashboard" className="dashboard-brand">
            Queue<span>Flow</span>.
          </Link>

          <Link to="/student-dashboard" className="token-back-link">
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </header>

        <main className="token-confirmation">

          <div className="confirmation-icon">
            <CheckCircle2 size={38} />
          </div>

          <span className="section-label">
            DEMONSTRATION CONFIRMATION
          </span>

          <h1>Your token is generated!</h1>

          <p className="confirmation-description">
            Your sample token details are shown below.
          </p>

          <div className="generated-token-card">

            <span className="token-caption">
              YOUR TOKEN NUMBER
            </span>

            <h2>{generatedToken.number}</h2>

            <div className="generated-token-details">

              <div>
                <span>Department</span>
                <strong>{generatedToken.department}</strong>
              </div>

              <div>
                <span>Service</span>
                <strong>{generatedToken.service}</strong>
              </div>

              <div>
                <span>Visit date</span>
                <strong>{generatedToken.date}</strong>
              </div>

              <div>
                <span>Purpose</span>
                <strong>{generatedToken.purpose}</strong>
              </div>

            </div>

            <div className="demo-notice">
              <Clock3 size={17} />
              This is a frontend demo token. It is not a real queue booking.
            </div>

          </div>

          <div className="confirmation-actions">

            <button
              type="button"
              className="dashboard-primary-btn"
              onClick={handleViewDetails}
            >
              View token details
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="token-reset-btn"
              onClick={handleReset}
            >
              <RotateCcw size={16} />
              Apply for another token
            </button>

          </div>

        </main>

      </div>
    );
  }

  // =====================================
  // TOKEN APPLICATION FORM
  // =====================================

  return (
    <div className="token-page">

      {/* HEADER */}

      <header className="token-header">

        <Link to="/student-dashboard" className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to="/student-dashboard" className="token-back-link">
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

      </header>

      <main className="token-content">

        {/* PAGE HEADING */}

        <div className="token-page-heading">

          <span className="section-label">
            COLLEGE SERVICE REQUEST
          </span>

          <h1>Generate your token</h1>

          <p>
            Select the service you need and submit your visit request.
          </p>

        </div>

        <div className="token-layout">

          {/* APPLICATION FORM */}

          <form
            className="token-form"
            onSubmit={handleSubmit}
          >

            {/* DEPARTMENT SELECTION */}

            <div className="token-form-section">

              <div className="form-section-heading">

                <span>01</span>

                <div>
                  <h3>Select a department</h3>
                  <p>
                    Choose the college office you want to visit.
                  </p>
                </div>

              </div>

              <div className="department-grid">

                {departments.map((department) => {

                  const Icon = department.icon;

                  const selected =
                    formData.department === department.name;

                  return (
                    <button
                      type="button"
                      key={department.name}
                      className={`department-option ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        handleDepartmentSelect(department.name)
                      }
                    >

                      <Icon size={22} />

                      <span>{department.name}</span>

                      {selected && (
                        <CheckCircle2 size={17} />
                      )}

                    </button>
                  );
                })}

              </div>

            </div>

            {/* SERVICE SELECTION */}

            <div className="token-form-section">

              <div className="form-section-heading">

                <span>02</span>

                <div>
                  <h3>Choose a service</h3>
                  <p>
                    Select the reason for your visit.
                  </p>
                </div>

              </div>

              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                disabled={!selectedDepartment}
                required
              >

                <option value="">
                  {selectedDepartment
                    ? "Select a service"
                    : "Select a department first"}
                </option>

                {selectedDepartment?.services.map((service) => (

                  <option value={service} key={service}>
                    {service}
                  </option>

                ))}

              </select>

            </div>

            {/* VISIT INFORMATION */}

            <div className="token-form-section">

              <div className="form-section-heading">

                <span>03</span>

                <div>
                  <h3>Visit information</h3>
                  <p>
                    Provide a few details about your request.
                  </p>
                </div>

              </div>

              <label className="token-field-label">
                Purpose of visit
              </label>

              <div className="token-textarea-wrapper">

                <FileText size={18} />

                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  placeholder="Briefly describe what you need assistance with..."
                  rows={4}
                  maxLength={300}
                  required
                />

              </div>

              <label className="token-field-label">
                Preferred visit date
              </label>

              <div className="token-date-wrapper">

                <CalendarDays size={18} />

                <input
                  type="date"
                  name="visitDate"
                  value={formData.visitDate}
                  onChange={handleChange}
                  min={today}
                  required
                />

              </div>

            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              className="token-submit-btn"
            >
              Generate token
              <ArrowRight size={18} />
            </button>

          </form>

          {/* INFORMATION PANEL */}

          <aside className="token-information">

            <div className="token-info-icon">
              <Ticket size={25} />
            </div>

            <h3>Before you apply</h3>

            <p>
              Keep these points in mind when booking your college service.
            </p>

            <div className="token-info-item">

              <span>01</span>

              <div>
                <strong>Choose carefully</strong>
                <p>
                  Select the correct department and service.
                </p>
              </div>

            </div>

            <div className="token-info-item">

              <span>02</span>

              <div>
                <strong>Explain your request</strong>
                <p>
                  Provide enough information about your visit.
                </p>
              </div>

            </div>

            <div className="token-info-item">

              <span>03</span>

              <div>
                <strong>Track your token</strong>
                <p>
                  Check your token details and queue position.
                </p>
              </div>

            </div>

            <div className="token-info-note">

              <Clock3 size={17} />

              Queue position and waiting time will be available
              after backend integration.

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
};

export default GenerateToken;
