
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  Ticket,
  Clock3,
  MapPin,
  Info,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { formatWaitingTime } from "../../utils/formatWaitingTime";
import { getQueuePositionDisplay } from "../../utils/queuePosition";
import useQueueEvents from "../../hooks/useQueueEvents";

const TokenDetails = () => {
  const location = useLocation();

  const role = (
    localStorage.getItem("queueflowRole") || "student"
  ).toLowerCase();
  const dashboardPath = role === "staff" ? "/staff-dashboard" : "/student-dashboard";

  const storageKey = `queueflowLatestToken_${role}`;

  // Read the saved token for the current role.
  let storedToken = null;

  try {
    const savedToken = localStorage.getItem(storageKey);

    if (savedToken) {
      storedToken = JSON.parse(savedToken);
    } else if (role === "student") {
      // Support tokens saved by the previous version.
      const oldToken = localStorage.getItem("queueflowLatestToken");
      storedToken = oldToken ? JSON.parse(oldToken) : null;
    }
  } catch (error) {
    console.error("Unable to read saved token:", error);
    storedToken = null;
  }

  // Prefer the token passed through navigation.
  const [token, setToken] = useState(location.state?.token || storedToken);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const tokenId = token?.id;

  const refreshToken = useCallback(() => {
    if (!tokenId) return;
    apiRequest(`/tokens/${tokenId}`)
      .then((record) => setToken({
        id: record._id,
        number: record.tokenNumber,
        department: record.department,
        service: record.service?.name,
        date: record.visitDate,
        status: record.status,
        purpose: record.purpose,
        queuePosition: record.queuePosition,
        activeTokensAhead: record.activeTokensAhead,
        estimatedWaitingMinutes: record.estimatedWaitingMinutes,
        averageServiceTimeMinutes: record.averageServiceTimeMinutes
      }))
      .catch((error) => setLoadError(error.message));
  }, [tokenId]);

  useEffect(() => {
    refreshToken();
  }, [refreshToken]);

  useQueueEvents(refreshToken);

  const cancelToken = async () => {
    if (!window.confirm("Cancel this token? This action cannot be undone.")) return;
    setSaving(true);
    try {
      const response = await apiRequest(`/tokens/${token.id}/cancel`, { method: "PATCH" });
      setToken((current) => ({
        ...current,
        status: response.token.status,
        queuePosition: response.token.queuePosition,
        activeTokensAhead: response.token.activeTokensAhead,
        estimatedWaitingMinutes: response.token.estimatedWaitingMinutes,
        averageServiceTimeMinutes: response.token.averageServiceTimeMinutes
      }));
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Save the token so it remains available after refresh.
  useEffect(() => {
    if (location.state?.token) {
      localStorage.setItem(
        storageKey,
        JSON.stringify(location.state.token)
      );
    }
  }, [location.state?.token, storageKey]);

  // Redirect if no token information is available.
  if (!token) {
    return <Navigate to="/generate-token" replace />;
  }

  return (
    <div className="token-details-page">

      {/* HEADER */}
      <header className="token-header">
        <Link to={dashboardPath} className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to={dashboardPath} className="token-back-link">
          <ArrowLeft size={17} />
          Dashboard
        </Link>
      </header>

      <main className="token-details-content">

        {/* PAGE HEADING */}
        <div className="details-heading">
          <span className="section-label">YOUR BOOKING</span>

          <h1>Token details</h1>

          <p>
            Review the information associated with your service request.
          </p>
        </div>

        {/* TOKEN INFORMATION */}
        <section className="details-status-card">

          <div className="details-status-top">
            <div className="details-ticket-icon">
              <Ticket size={26} />
            </div>

            <span className="details-status-badge">
              <span></span>
              {token.status || "Token"}
            </span>
          </div>

          <span className="details-token-label">
            YOUR TOKEN NUMBER
          </span>

          <h2>{token.number || "Not available"}</h2>

          <div className="details-divider"></div>

          <div className="details-information-grid">

            <div>
              <span>Department</span>
              <strong>{token.department || "Not specified"}</strong>
            </div>

            <div>
              <span>Service</span>
              <strong>{token.service || "Not specified"}</strong>
            </div>

            <div>
              <span>Preferred visit date</span>
              <strong>{token.date ? new Date(token.date).toLocaleDateString() : "Not specified"}</strong>
            </div>

            <div>
              <span>Booking status</span>
              <strong className="details-pending">{token.status || "Unknown"}</strong>
            </div>

          </div>
        </section>

        {/* QUEUE INFORMATION */}
        <section className="queue-position-card">

          <div className="queue-position-heading">
            <div>
              <span className="section-label">
                QUEUE INFORMATION
              </span>

              <h3>Your waiting information</h3>
            </div>

            <Clock3 size={23} />
          </div>

          <div className="queue-information-grid">

            <div>
              <span>Queue position</span>
              <strong>{getQueuePositionDisplay(token)}</strong>
              <small>
                Based on active waiting tokens
              </small>
            </div>

            <div>
              <span>Estimated waiting time</span>
              <strong>
                {["Completed", "Cancelled"].includes(token.status)
                  ? "Not applicable"
                  : formatWaitingTime(token.estimatedWaitingMinutes)}
              </strong>
              <small>
                {token.status === "Serving"
                  ? "Currently serving"
                  : token.averageServiceTimeMinutes
                    ? `Based on ${token.averageServiceTimeMinutes} minutes per token`
                    : "Waiting estimate unavailable"}
              </small>
            </div>

          </div>

          <div className="queue-demo-note">
            <Info size={17} />

            {token.status === "Waiting"
              ? `${token.activeTokensAhead ?? "No"} active token${token.activeTokensAhead === 1 ? "" : "s"} ahead`
              : "Waiting estimates are shown only for active queue requests."}
          </div>
          {loadError && <p role="alert">{loadError}</p>}

        </section>

        {/* VISIT INSTRUCTIONS */}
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

        {/* ACTION BUTTONS */}
        <div className="details-actions">
        {token.id && ["Waiting", "Serving"].includes(token.status) && (
          <button type="button" className="details-secondary-btn" onClick={cancelToken} disabled={saving}>
            <XCircle size={17} />
            {saving ? "Cancelling..." : "Cancel token"}
          </button>
        )}

          <Link
            to={dashboardPath}
            className="dashboard-primary-btn"
          >
            Back to dashboard
          </Link>

          <Link
            to="/generate-token"
            className="details-secondary-btn"
          >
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
