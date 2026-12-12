
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Ticket,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Filter,
  History
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { formatWaitingTime } from "../../utils/formatWaitingTime";
import { getQueuePositionDisplay } from "../../utils/queuePosition";
import useQueueEvents from "../../hooks/useQueueEvents";

const TokenHistory = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const dashboardPath = localStorage.getItem("queueflowRole") === "staff"
    ? "/staff-dashboard"
    : "/student-dashboard";

  const [tokenRecords, setTokenRecords] = useState([]);
  const [loadError, setLoadError] = useState("");

  const refreshHistory = useCallback(() => {
    apiRequest("/tokens/history")
      .then((tokens) => {
        setTokenRecords(tokens.map((token) => ({
          id: token._id,
          number: token.tokenNumber,
          department: token.department,
          service: token.service?.name || "Not specified",
          date: token.visitDate
            ? new Date(token.visitDate).toLocaleDateString()
            : "Date not available",
          status: token.status,
          queuePosition: token.queuePosition,
          activeTokensAhead: token.activeTokensAhead,
          estimatedWaitingMinutes: token.estimatedWaitingMinutes
        })));
      })
      .catch((error) => setLoadError(error.message));
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  useQueueEvents(refreshHistory);

  // Search and filter records.
  const filteredTokens = useMemo(() => {
    return tokenRecords.filter((token) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (token.number || "").toLowerCase().includes(search) ||
        (token.department || "").toLowerCase().includes(search) ||
        (token.service || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        token.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tokenRecords, searchTerm, statusFilter]);

  const completedCount = tokenRecords.filter(
    (token) => token.status === "Completed"
  ).length;

  const waitingCount = tokenRecords.filter(
    (token) => token.status === "Waiting"
  ).length;

  const cancelledCount = tokenRecords.filter(
    (token) => token.status === "Cancelled"
  ).length;

  return (
    <div className="token-history-page">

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

      <main className="history-content">

        {/* PAGE HEADING */}

        <section className="history-heading">
          <div>
            <span className="section-label">YOUR ACTIVITY</span>

            <h1>Token history</h1>

            <p>
              Keep track of your previous college service requests.
            </p>
          </div>

          <Link
            to="/generate-token"
            className="dashboard-primary-btn"
          >
            <Ticket size={17} />
            Generate token
          </Link>
        </section>

        {/* SUMMARY */}

        <section className="history-summary">

          <div className="history-summary-card">
            <div className="history-summary-icon total">
              <History size={21} />
            </div>

            <div>
              <span>Total requests</span>
              <strong>{tokenRecords.length}</strong>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon completed">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <span>Completed</span>
              <strong>{completedCount}</strong>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon waiting">
              <Clock3 size={21} />
            </div>

            <div>
              <span>Waiting</span>
              <strong>{waitingCount}</strong>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon cancelled">
              <XCircle size={21} />
            </div>

            <div>
              <span>Cancelled</span>
              <strong>{cancelledCount}</strong>
            </div>
          </div>

        </section>

        {/* FILTERS */}

        <section className="history-list-section">

          <div className="history-list-heading">
            <div>
              <h3>All token requests</h3>
              <p>Review your service booking records.</p>
            </div>
          </div>

          <div className="history-toolbar">

            <div className="history-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search token or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="history-filter">
              <Filter size={17} />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                <option value="Waiting">Waiting</option>
                <option value="Serving">Serving</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

          </div>

          {/* TOKEN TABLE */}

          <div className="history-records-wrapper">

            <table className="history-records-table">

              <thead>
                <tr>
                  <th>Token number</th>
                  <th>Department / Service</th>
                  <th>Booking date</th>
                  <th>Status</th>
                  <th>Queue position</th>
                  <th>Estimated wait</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>

                {filteredTokens.map((token) => (

                  <tr key={token.id}>

                    <td>
                      <div className="history-token-number">
                        <Ticket size={16} />
                        <strong>{token.number}</strong>
                      </div>
                    </td>

                    <td>
                      <div className="history-department">
                        <strong>{token.department}</strong>
                        <span>{token.service}</span>
                      </div>
                    </td>

                    <td>
                      <div className="history-date">
                        <CalendarDays size={15} />
                        {token.date}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`history-status ${
                          (token.status || "Waiting").toLowerCase()
                        }`}
                      >
                        {token.status || "Waiting"}
                      </span>
                    </td>

                    <td>
                      {getQueuePositionDisplay(token)}
                    </td>

                    <td>
                      {token.status === "Waiting"
                        ? formatWaitingTime(token.estimatedWaitingMinutes)
                        : token.status === "Serving"
                          ? "Currently serving"
                          : "Not applicable"}
                    </td>

                    <td>
                      {token.number.startsWith("QF") ? (
                        <Link
                          to="/token-details"
                          state={{ token: {
                            id: token.id,
                            number: token.number,
                            department: token.department,
                            service: token.service,
                            date: token.date,
                            status: token.status
                          } }}
                          className="history-detail-note"
                        >
                          View details <ArrowRight size={14} />
                        </Link>
                      ) : (
                        <span className="history-detail-note">
                          Sample record
                        </span>
                      )}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {filteredTokens.length === 0 && (
              <div className="history-empty-state">
                <Search size={28} />

                <h3>{loadError ? "Unable to load token history" : "No matching tokens found"}</h3>

                <p>
                  {loadError || "Try another search term, change the status filter, or generate a token."}
                </p>
              </div>
            )}

          </div>

          <div className="history-record-count">
            Showing {filteredTokens.length} of {tokenRecords.length} records
          </div>

        </section>

        <footer className="history-footer">
          QueueFlow · College Digital Queue Management
        </footer>

      </main>

    </div>
  );
};

export default TokenHistory;
