
import React, { useMemo, useState } from "react";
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

const TokenHistory = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Demonstration records
  const tokenRecords = [
    {
      number: "QF284",
      department: "Accounts",
      service: "Fee Payment",
      date: "27 Nov 2026",
      status: "Waiting"
    },
    {
      number: "QF193",
      department: "Examination Cell",
      service: "Certificate Request",
      date: "24 Nov 2026",
      status: "Completed"
    },
    {
      number: "QF156",
      department: "Library",
      service: "Book Return",
      date: "20 Nov 2026",
      status: "Completed"
    },
    {
      number: "QF121",
      department: "Administration",
      service: "ID Card Request",
      date: "17 Nov 2026",
      status: "Cancelled"
    },
    {
      number: "QF098",
      department: "Accounts",
      service: "Scholarship Enquiry",
      date: "12 Nov 2026",
      status: "Completed"
    },
    {
      number: "QF076",
      department: "Examination Cell",
      service: "Exam Enquiry",
      date: "08 Nov 2026",
      status: "Cancelled"
    }
  ];

  // Search and filter records
  const filteredTokens = useMemo(() => {
    return tokenRecords.filter((token) => {
      const matchesSearch =
        token.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.service.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || token.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, statusFilter]);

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
        <Link to="/student-dashboard" className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <Link to="/student-dashboard" className="token-back-link">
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

          <Link to="/generate-token" className="dashboard-primary-btn">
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
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>

                {filteredTokens.map((token) => (

                  <tr key={token.number}>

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
                        className={`history-status ${token.status.toLowerCase()}`}
                      >
                        {token.status}
                      </span>
                    </td>

                    <td>
                      <span className="history-detail-note">
                        Sample record
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {filteredTokens.length === 0 && (
              <div className="history-empty-state">
                <Search size={28} />
                <h3>No matching tokens found</h3>
                <p>
                  Try another search term or change the status filter.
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
