
import React from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  Ticket,
  Clock3,
  CalendarDays,
  MapPin,
  CheckCircle2,
  Info,
  Download
} from "lucide-react";

const TokenDetails = () => {
  const location = useLocation();
  const token = location.state?.token;

  // If no token was passed, return to the token application page.
  if (!token) {
    return <Navigate to="/generate-token" replace />;
  }

  return (
    <div className="token-details-page">

      <header className="token-header">
        <Link to="/student-dashboard" className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to="/student-dashboard" className="token-back-link">
          <ArrowLeft size={17} />
          Dashboard
        </Link>
      </header>

      <main className="token-details-content">

        <div className="details-heading">
          <span className="section-label">YOUR BOOKING</span>
          <h1>Token details</h1>
          <p>Review the information associated with your service request.</p>
        </div>

        <section className="details-status-card">

          <div className="details-status-top">
            <div className="details-ticket-icon">
              <Ticket size={26} />
            </div>

            <span className="details-status-badge">
              <span></span>
              Booking created · Demo
            </span>
          </div>

          <span className="details-token-label">YOUR TOKEN NUMBER</span>
          <h2>{token.number}</h2>

          <div className="details-divider"></div>

          <div className="details-information-grid">

            <div>
              <span>Department</span>
              <strong>{token.department}</strong>
            </div>

            <div>
              <span>Service</span>
              <strong>{token.service}</strong>
            </div>

            <div>
              <span>Preferred visit date</span>
              <strong>{token.date}</strong>
            </div>

            <div>
              <span>Booking status</span>
              <strong className="details-pending">Pending confirmation</strong>
            </div>

          </div>

        </section>

        <section className="queue-position-card">

          <div className="queue-position-heading">
            <div>
              <span className="section-label">QUEUE INFORMATION</span>
              <h3>Your waiting information</h3>
            </div>

            <Clock3 size={23} />
          </div>

          <div className="queue-information-grid">

            <div>
              <span>Queue position</span>
              <strong>--</strong>
              <small>Available after booking confirmation</small>
            </div>

            <div>
              <span>Estimated waiting time</span>
              <strong>--</strong>
              <small>Depends on live queue activity</small>
            </div>

          </div>

          <div className="queue-demo-note">
            <Info size={17} />
            This is a demonstration booking. Live queue allocation
            and waiting-time calculations will be connected to the backend.
          </div>

        </section>

        <section className="visit-instructions">

          <div className="instruction-icon">
            <MapPin size={22} />
          </div>

          <div>
            <h3>Before visiting the department</h3>
            <p>
              Keep your token number available and visit the selected
              department on your preferred date. Check QueueFlow for
              updated booking information.
            </p>
          </div>

        </section>

        <div className="details-actions">

          <Link to="/student-dashboard" className="dashboard-primary-btn">
            Back to dashboard
          </Link>

          <Link to="/generate-token" className="details-secondary-btn">
            <Ticket size={17} />
            Apply for another token
          </Link>

        </div>

        <p className="details-footer">
          QueueFlow · College Digital Queue Management
        </p>

      </main>

    </div>
  );
};

export default TokenDetails;
