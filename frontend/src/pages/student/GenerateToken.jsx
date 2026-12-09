
import { useEffect, useMemo, useState } from "react";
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
import { apiRequest } from "../../services/api";

const GenerateToken = () => {
  const navigate = useNavigate();

  const role = (
    localStorage.getItem("queueflowRole") || "student"
  ).toLowerCase();
  const dashboardPath = role === "staff" ? "/staff-dashboard" : "/student-dashboard";

  const latestTokenKey = `queueflowLatestToken_${role}`;

  const [formData, setFormData] = useState({
    department: "",
    service: "",
    purpose: "",
    visitDate: ""
  });

  const [generatedToken, setGeneratedToken] = useState(null);
  const [availableServices, setAvailableServices] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/services")
      .then(setAvailableServices)
      .catch((error) => setLoadError(error.message));
  }, []);

  const departments = useMemo(() => {
    const icons = {
      Accounts: Wallet,
      "Examination Cell": GraduationCap,
      Library: BookOpen,
      Administration: Building2
    };
    return [...new Set(availableServices.map((service) => service.department))].map((name) => ({
      name,
      icon: icons[name] || Building2,
      services: availableServices.filter((service) => service.department === name)
    }));
  }, [availableServices]);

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

  // Generate and save token
  const handleSubmit = async (e) => {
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

    const selectedService = availableServices.find(
        (item) => item.department === formData.department && item.name === formData.service
      );
    if (!selectedService) {
      alert("This service is not available. Refresh and choose an active service.");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiRequest("/tokens", {
        method: "POST",
        body: JSON.stringify({
          serviceId: selectedService._id,
          purpose: formData.purpose.trim(),
          visitDate: formData.visitDate
        })
      });

      const token = {
        id: data.token._id,
        number: data.token.tokenNumber,
        department: data.token.department,
        service: data.token.service?.name || formData.service,
        purpose: data.token.purpose,
        date: data.token.visitDate,
        status: data.token.status
      };
      localStorage.setItem(latestTokenKey, JSON.stringify(token));
      if (role === "student") {
        localStorage.setItem("queueflowLatestToken", JSON.stringify(token));
      }
      setGeneratedToken(token);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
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
          <Link to={dashboardPath} className="dashboard-brand">
            Queue<span>Flow</span>.
          </Link>

          <Link to={dashboardPath} className="token-back-link">
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </header>

        <main className="token-confirmation">

          <div className="confirmation-icon">
            <CheckCircle2 size={38} />
          </div>

          <span className="section-label">
            TOKEN CONFIRMATION
          </span>

          <h1>Your token is generated!</h1>

          <p className="confirmation-description">
            Your token details are shown below.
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
                <strong>{new Date(generatedToken.date).toLocaleDateString()}</strong>
              </div>

              <div>
                <span>Purpose</span>
                <strong>{generatedToken.purpose}</strong>
              </div>

            </div>

            <div className="demo-notice">
              <Clock3 size={17} />
              Keep this token number to track your queue request.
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

        <Link to={dashboardPath} className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to={dashboardPath} className="token-back-link">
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

                  <option value={service.name} key={service._id}>
                    {service.name}
                  </option>

                ))}

              </select>
              {loadError && <p role="alert">{loadError}</p>}
              {!loadError && availableServices.length === 0 && (
                <p>No active services are available yet. Contact the administrator.</p>
              )}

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
              disabled={isSubmitting || !availableServices.length}
            >
              {isSubmitting ? "Submitting..." : "Generate token"}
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

              Queue position uses active tokens. Estimated wait time is not configured.

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
};

export default GenerateToken;
