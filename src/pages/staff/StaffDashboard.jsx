
import React from "react";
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

const StaffDashboard = () => {
  const location = useLocation();

  const services = [
    {
      name: "Accounts",
      description: "Fee and account-related assistance",
      icon: Wallet,
    },
    {
      name: "Examination Cell",
      description: "Certificates and examination queries",
      icon: GraduationCap,
    },
    {
      name: "Library",
      description: "Library-related assistance",
      icon: BookOpen,
    },
    {
      name: "Administration",
      description: "General college services",
      icon: Building2,
    },
  ];

  const recentTokens = [
    {
      token: "QF312",
      service: "Accounts",
      date: "25 Nov 2026",
      status: "Completed",
    },
    {
      token: "QF287",
      service: "Library",
      date: "21 Nov 2026",
      status: "Completed",
    },
    {
      token: "QF264",
      service: "Examination Cell",
      date: "18 Nov 2026",
      status: "Cancelled",
    },
  ];

  return (
    <div className="student-dashboard">

      {/* SIDEBAR */}

      <aside className="student-sidebar">

        <Link to="/" className="dashboard-brand">
          Queue<span>Flow</span>.
        </Link>

        <div className="sidebar-profile">
          <div className="profile-avatar">S</div>

          <div>
            <strong>Staff Member</strong>
            <small>Staff Account</small>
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
          <Link to="/staff-login">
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

              <h1>Welcome back, Staff Member.</h1>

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
                Sample data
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

                  <h2>QF328</h2>

                  <p>Library Department · Book Return</p>
                </div>

              </div>

              <div className="token-status">
                <span>STATUS</span>
                <strong>Waiting</strong>
              </div>

              <div className="token-metric">
                <span>YOUR POSITION</span>
                <strong>03</strong>
                <small>In the queue</small>
              </div>

              <div className="token-metric">
                <span>ESTIMATED WAIT</span>
                <strong>10 min</strong>
                <small>Illustrative estimate</small>
              </div>

              <Link
                to="/token-details"
                className="token-view-link"
              >
                View details <ArrowRight size={17} />
              </Link>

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
                <strong>12</strong>
                <small>All time</small>
              </div>

            </div>

            <div className="student-stat-card">

              <div className="stat-icon green">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <span>Completed</span>
                <strong>10</strong>
                <small>Successfully served</small>
              </div>

            </div>

            <div className="student-stat-card">

              <div className="stat-icon amber">
                <Clock3 size={20} />
              </div>

              <div>
                <span>Pending</span>
                <strong>1</strong>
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

                    <tr key={token.token}>

                      <td className="history-token">
                        {token.token}
                      </td>

                      <td>{token.service}</td>

                      <td>{token.date}</td>

                      <td>
                        <span
                          className={`history-status ${
                            token.status === "Completed"
                              ? "completed"
                              : "cancelled"
                          }`}
                        >
                          {token.status}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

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
