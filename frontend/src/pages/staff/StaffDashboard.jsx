
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  History,
  Settings,
  LogOut,
  Bell,
  Search,
  ArrowRight,
  Clock3,
  CheckCircle2,
  Wallet,
  GraduationCap,
  BookOpen,
  Building2,
  Menu,
} from "lucide-react";
import { apiRequest, logout } from "../../services/api";
import useQueueEvents from "../../hooks/useQueueEvents";

const StaffDashboard = () => {
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState("");

  const refresh = useCallback(() => Promise.all([
    apiRequest("/user/profile"),
    apiRequest("/tokens"),
    apiRequest("/services")
  ]).then(([profileResponse, queueTokens, availableServices]) => {
    setProfile(profileResponse.user);
    setTokens(queueTokens);
    const icons = {
      Accounts: Wallet,
      "Examination Cell": GraduationCap,
      Library: BookOpen,
      Administration: Building2
    };
    setServices([...new Map(availableServices.map((service) => [service.department, {
      name: service.department,
      description: service.description || "College service assistance",
      icon: icons[service.department] || Building2
    }])).values()]);
    setLoadError("");
  }).catch((error) => setLoadError(error.message)), []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useQueueEvents(refresh);

  const activeToken = tokens.find((token) => token.status === "Serving") ||
    [...tokens].filter((token) => token.status === "Waiting")
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
  const recentTokens = tokens.slice(0, 5);
  const transitionToken = async (token, status) => {
    try {
      await apiRequest(`/tokens/${token._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      await refresh();
    } catch (error) {
      setLoadError(error.message);
    }
  };
  const cancelToken = async (token) => {
    if (!window.confirm(`Cancel token ${token.tokenNumber}?`)) return;
    try {
      await apiRequest(`/tokens/${token._id}/cancel`, { method: "PATCH" });
      await refresh();
    } catch (error) {
      setLoadError(error.message);
    }
  };

  return (
    <div className="student-dashboard">

      {/* SIDEBAR */}

      <aside className="student-sidebar">

        <Link to="/" className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <div className="sidebar-profile">
          <div className="profile-avatar">{profile?.name?.[0] || "S"}</div>

          <div>
            <strong>{profile?.name || "Staff Member"}</strong>
            <small>{profile?.department || "Staff Account"}</small>
          </div>
        </div>

        <span className="sidebar-heading">WORKSPACE</span>

        <nav className="dashboard-menu">

          <Link
            to="/staff-dashboard"
            className={
              location.pathname === "/staff-dashboard" ? "active" : ""
            }
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/generate-token">
            <Ticket size={19} />
            Generate Token
          </Link>

          <Link to="/token-details">
            <Ticket size={19} />
            Token Details
          </Link>

          <Link to="/token-history">
            <History size={19} />
            Token History
          </Link>

          <Link
            to="/notifications"
            className={
              location.pathname === "/notifications" ? "active" : ""
            }
          >
            <Bell size={19} />
            Notifications
          </Link>

        </nav>

        <span className="sidebar-heading">ACCOUNT</span>

        <nav className="dashboard-menu">

          <Link
            to="/settings"
            className={
              location.pathname === "/settings" ? "active" : ""
            }
          >
            <Settings size={19} />
            Settings
          </Link>

        </nav>

        <div className="sidebar-bottom">
          <Link to="/staff-login" onClick={() => { logout().catch(() => {}); }}>
            <LogOut size={18} />
            Sign out
          </Link>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="student-main">

        <header className="dashboard-topbar">

          <div className="topbar-left">

            <button className="mobile-menu" aria-label="Open menu">
              <Menu size={22} />
            </button>

            <div>
              <span className="topbar-label">STAFF WORKSPACE</span>
              <h2>Dashboard</h2>
            </div>

          </div>

          <div className="topbar-actions">

            <div className="dashboard-search">
              <Search size={17} />
              <input placeholder="Search services..." />
            </div>

            <Link
              to="/notifications"
              className="notification-btn"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span></span>
            </Link>

            <div className="topbar-avatar">S</div>

          </div>

        </header>

        <div className="dashboard-content">

          {/* WELCOME */}

          <section className="student-welcome">

            <div>
              <span className="section-label">
                STAFF SERVICE PORTAL
              </span>

              <h1>Welcome back{profile?.name ? `, ${profile.name}` : ""}.</h1>

              <p>
                Access college services and manage your personal
                token requests in one place.
              </p>
            </div>

            <Link
              to="/generate-token"
              className="dashboard-primary-btn"
            >
              <Ticket size={18} />
              Generate a token
            </Link>

          </section>

          {/* ACTIVE TOKEN */}

          <section className="active-token-section">

            <div className="section-title-row">

              <div>
                <span className="section-label">
                  YOUR CURRENT ACTIVITY
                </span>

                <h3>Active token</h3>
              </div>

              <span className="active-indicator">
                <span></span>
                {activeToken ? "Queue data" : "No active tokens"}
              </span>

            </div>

            <div className="active-token-card">

              <div className="token-main-info">

                <div className="token-icon">
                  <Ticket size={23} />
                </div>

                <div>
                  <span className="token-caption">
                    TOKEN NUMBER
                  </span>

                  <h2>{activeToken?.tokenNumber || "—"}</h2>

                  <p>{activeToken ? `${activeToken.department} · ${activeToken.service?.name || "Service"}` : "No tokens waiting"}</p>
                </div>

              </div>

              <div className="token-status">
                <span>STATUS</span>
                <strong>{activeToken?.status || "—"}</strong>
              </div>

              <div className="token-metric">
                <span>YOUR POSITION</span>
                <strong>{activeToken?.queuePosition ?? "—"}</strong>
                <small>In the queue</small>
              </div>

              <div className="token-metric">
                <span>ESTIMATED WAIT</span>
                <strong>—</strong>
                <small>Not available</small>
              </div>

              <Link
                to="/token-details"
                state={{ token: activeToken ? {
                  id: activeToken._id,
                  number: activeToken.tokenNumber,
                  department: activeToken.department,
                  service: activeToken.service?.name,
                  date: activeToken.visitDate,
                  status: activeToken.status,
                  queuePosition: activeToken.queuePosition
                } : null }}
                className="token-view-link"
              >
                View details <ArrowRight size={17} />
              </Link>
              {activeToken?.status === "Waiting" && (
                <button type="button" className="queue-action-button call" onClick={() => transitionToken(activeToken, "Serving")}>
                  Call next
                </button>
              )}
              {activeToken?.status === "Serving" && (
                <button type="button" className="queue-action-button call" onClick={() => transitionToken(activeToken, "Completed")}>
                  Mark completed
                </button>
              )}
              {activeToken && ["Waiting", "Serving"].includes(activeToken.status) && (
                <button type="button" className="queue-action-button pause" onClick={() => cancelToken(activeToken)}>
                  Cancel token
                </button>
              )}

            </div>

          </section>

          {/* STATISTICS */}

          <section className="student-stats">

            <div className="student-stat-card">

              <div className="stat-icon sage">
                <Ticket size={20} />
              </div>

              <div>
                <span>Total tokens</span>
                <strong>{tokens.length}</strong>
                <small>All time</small>
              </div>

            </div>

            <div className="student-stat-card">

              <div className="stat-icon green">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <span>Completed</span>
                <strong>{tokens.filter((token) => token.status === "Completed").length}</strong>
                <small>Successfully served</small>
              </div>

            </div>

            <div className="student-stat-card">

              <div className="stat-icon amber">
                <Clock3 size={20} />
              </div>

              <div>
                <span>Pending</span>
                <strong>{tokens.filter((token) => ["Waiting", "Serving"].includes(token.status)).length}</strong>
                <small>Active token</small>
              </div>

            </div>

          </section>

          {/* SERVICES */}

          <section className="student-services">

            <div className="section-title-row">

              <div>
                <span className="section-label">
                  CAMPUS DIRECTORY
                </span>

                <h3>Available services</h3>
              </div>

              <Link
                to="/generate-token"
                className="view-all-link"
              >
                View all <ArrowRight size={16} />
              </Link>

            </div>

            <div className="student-service-grid">

              {services.map((service) => {

                const Icon = service.icon;

                return (
                  <Link
                    to="/generate-token"
                    className="student-service-card"
                    key={service.name}
                  >

                    <div className="service-icon">
                      <Icon size={22} />
                    </div>

                    <h4>{service.name}</h4>

                    <p>{service.description}</p>

                    <span className="service-card-link">
                      Apply for token
                      <ArrowRight size={15} />
                    </span>

                  </Link>
                );
              })}

            </div>

          </section>

          {/* RECENT TOKENS */}

          <section className="recent-history">

            <div className="section-title-row">

              <div>
                <span className="section-label">
                  YOUR ACTIVITY
                </span>

                <h3>Recent tokens</h3>
              </div>

              <Link
                to="/token-history"
                className="view-all-link"
              >
                Full history <ArrowRight size={16} />
              </Link>

            </div>

            <div className="history-table-wrapper">

              <table className="student-history-table">

                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {recentTokens.map((token) => (

                    <tr key={token._id}>

                      <td className="history-token">
                        {token.tokenNumber}
                      </td>

                      <td>{token.department}</td>

                      <td>{new Date(token.visitDate).toLocaleDateString()}</td>

                      <td>
                        <span
                          className={`history-status ${
                            token.status.toLowerCase()
                          }`}
                        >
                          {token.status}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>
              {loadError && <p role="alert">{loadError}</p>}
              {!loadError && recentTokens.length === 0 && <p>No queue tokens yet.</p>}

            </div>

          </section>

          <footer className="student-dashboard-footer">
            QueueFlow · College Digital Queue Management
          </footer>

        </div>

      </main>

    </div>
  );
};

export default StaffDashboard;
