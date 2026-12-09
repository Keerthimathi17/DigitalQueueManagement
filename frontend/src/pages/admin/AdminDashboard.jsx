
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  Settings,
  LogOut,
  Bell,
  Search,
  ArrowUpRight,
  Clock3,
  Ticket,
  Building2,
  CheckCircle2,
  MoreHorizontal,
  Plus,
  Activity,
} from "lucide-react";
import { apiRequest, logout } from "../../services/api";
import useQueueEvents from "../../hooks/useQueueEvents";

const AdminDashboard = () => {
  const location = useLocation();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  const refreshDashboard = useCallback(() => {
    apiRequest("/admin/dashboard")
      .then(setDashboard)
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  useQueueEvents(refreshDashboard);

  const queueData = dashboard?.queueOverview || [];
  const activityData = (dashboard?.recentTokens || []).map((token) => ({
    title: `Token ${token.status.toLowerCase()}`,
    detail: `${token.user?.name || "User"} · ${token.service?.name || token.department}`,
    time: new Date(token.updatedAt).toLocaleString(),
    icon: token.status === "Completed" ? CheckCircle2 : Ticket
  }));

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <div className="admin-brand">
          <div className="admin-brand-icon">Q</div>

          <div>
            <h2>QueueFlow</h2>
            <span>Administration</span>
          </div>
        </div>

        <div className="admin-nav-label">WORKSPACE</div>

        <nav className="admin-nav">

          <Link
            to="/admin-dashboard"
            className={`admin-nav-link ${
              location.pathname === "/admin-dashboard" ? "active" : ""
            }`}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/manage-queue"
            className={`admin-nav-link ${
              location.pathname === "/manage-queue" ? "active" : ""
            }`}
          >
            <Ticket size={19} />
            <span>Manage Queue</span>
          </Link>

          <Link
            to="/manage-students"
            className={`admin-nav-link ${
              location.pathname === "/manage-students" ? "active" : ""
            }`}
          >
            <Users size={19} />
            <span>Students</span>
          </Link>

          <Link
            to="/manage-staff"
            className={`admin-nav-link ${
              location.pathname === "/manage-staff" ? "active" : ""
            }`}
          >
            <BriefcaseBusiness size={19} />
            <span>Staff</span>
          </Link>

          <Link
            to="/manage-services"
            className={`admin-nav-link ${
              location.pathname === "/manage-services" ? "active" : ""
            }`}
          >
            <Building2 size={19} />
            <span>Services</span>
          </Link>

          <Link
            to="/notifications"
            className={`admin-nav-link ${
              location.pathname === "/notifications" ? "active" : ""
            }`}
          >
            <Bell size={19} />
            <span>Notifications</span>
          </Link>

        </nav>

        <div className="admin-sidebar-bottom">

          <Link
            to="/settings"
            className={`admin-nav-link ${
              location.pathname === "/settings" ? "active" : ""
            }`}
          >
            <Settings size={19} />
            <span>Settings</span>
          </Link>

          <Link
            to="/admin-login"
            onClick={() => { logout().catch(() => {}); }}
            className="admin-nav-link admin-logout"
          >
            <LogOut size={19} />
            <span>Sign out</span>
          </Link>

          <div className="admin-profile">
            <div className="admin-avatar">AD</div>

            <div>
              <strong>Administrator</strong>
              <span>System Admin</span>
            </div>
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="admin-main">

        <header className="admin-topbar">

          <div>
            <p className="admin-breadcrumb">
              Workspace / Dashboard
            </p>
            <h1>Overview</h1>
          </div>

          <div className="admin-topbar-actions">

            <div className="admin-search">
              <Search size={17} />
              <input type="text" placeholder="Search anything..." />
            </div>

            <Link
              to="/notifications"
              className="admin-icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="admin-notification-dot"></span>
            </Link>

            <div className="admin-top-avatar">AD</div>

          </div>

        </header>

        {/* WELCOME */}

        <section className="admin-welcome">

          <div>
            <p className="admin-eyebrow">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long", month: "long", day: "numeric", year: "numeric"
              }).toUpperCase()}
            </p>

            <h2>Administration overview</h2>

            <p>
              Here's what's happening across your campus service queues today.
            </p>
          </div>

          <Link to="/manage-queue" className="admin-primary-button">
            <Plus size={18} />
            Manage queues
          </Link>

        </section>

        {/* STATISTICS */}

        <section className="admin-stats-grid">

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <span>Total Students</span>
              <div className="admin-stat-icon sage">
                <Users size={20} />
              </div>
            </div>
            <h2>{dashboard?.totalStudents ?? "—"}</h2>
            <p className="admin-stat-note">
              Registered student accounts
            </p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <span>Staff Members</span>
              <div className="admin-stat-icon blue">
                <BriefcaseBusiness size={20} />
              </div>
            </div>
            <h2>{dashboard?.totalStaff ?? "—"}</h2>
            <p className="admin-stat-note">
              Active staff accounts
            </p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <span>Active Queues</span>
              <div className="admin-stat-icon amber">
                <Activity size={20} />
              </div>
            </div>
            <h2>{dashboard?.activeServices ?? "—"}</h2>
            <p className="admin-stat-note">
              Across campus departments
            </p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <span>Waiting Tokens</span>
              <div className="admin-stat-icon rose">
                <Clock3 size={20} />
              </div>
            </div>
            <h2>{dashboard?.waitingTokens ?? "—"}</h2>
            <p className="admin-stat-note">
              Currently waiting for service
            </p>
          </div>

        </section>

        {/* QUEUE AND ACTIVITY */}

        <section className="admin-content-grid">

          <div className="admin-panel admin-queue-panel">

            <div className="admin-panel-heading">
              <div>
                <h3>Department Queue Overview</h3>
                <p>Current queue status across campus</p>
              </div>

              <Link to="/manage-queue" className="admin-text-link">
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="admin-table-wrap">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Service</th>
                    <th>Waiting</th>
                    <th>Now Serving</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {queueData.map((item) => (
                    <tr key={item.id}>

                      <td className="admin-department-cell">
                        {item.department}
                      </td>

                      <td>{item.service}</td>

                      <td>
                        <strong>{item.waiting}</strong>
                      </td>

                      <td>{item.serving}</td>

                      <td>
                        <span
                          className={`admin-status ${
                            item.status === "Paused" ? "busy" : "normal"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                    </tr>
                  ))}
                  {queueData.length === 0 && (
                    <tr><td colSpan="5">{error || "No service queues available."}</td></tr>
                  )}

                </tbody>

              </table>

            </div>

          </div>

          {/* RECENT ACTIVITY */}

          <div className="admin-panel admin-activity-panel">

            <div className="admin-panel-heading">

              <div>
                <h3>Recent Activity</h3>
                <p>Latest campus updates</p>
              </div>

              <button
                className="admin-more-button"
                aria-label="More options"
              >
                <MoreHorizontal size={20} />
              </button>

            </div>

            <div className="admin-activity-list">

              {activityData.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div className="admin-activity-item" key={index}>

                    <div className="admin-activity-icon">
                      <Icon size={17} />
                    </div>

                    <div className="admin-activity-info">
                      <strong>{activity.title}</strong>
                      <span>{activity.detail}</span>
                      <small>{activity.time}</small>
                    </div>

                  </div>
                );
              })}

            </div>

          </div>

        </section>

        {/* QUICK MANAGEMENT */}

        <section className="admin-panel admin-quick-panel">

          <div className="admin-panel-heading">
            <div>
              <h3>Quick Management</h3>
              <p>Manage the main parts of your queue system</p>
            </div>
          </div>

          <div className="admin-quick-grid">

            <Link to="/manage-queue" className="admin-quick-card">
              <div className="admin-quick-icon sage">
                <Ticket size={21} />
              </div>

              <div>
                <strong>Manage Queue</strong>
                <span>Monitor and update active queues</span>
              </div>

              <ArrowUpRight size={18} />
            </Link>

            <Link to="/manage-students" className="admin-quick-card">
              <div className="admin-quick-icon blue">
                <Users size={21} />
              </div>

              <div>
                <strong>Manage Students</strong>
                <span>View student account records</span>
              </div>

              <ArrowUpRight size={18} />
            </Link>

            <Link to="/manage-staff" className="admin-quick-card">
              <div className="admin-quick-icon amber">
                <BriefcaseBusiness size={21} />
              </div>

              <div>
                <strong>Manage Staff</strong>
                <span>Manage staff account records</span>
              </div>

              <ArrowUpRight size={18} />
            </Link>

            <Link to="/manage-services" className="admin-quick-card">
              <div className="admin-quick-icon rose">
                <Building2 size={21} />
              </div>

              <div>
                <strong>Manage Services</strong>
                <span>Configure departments and services</span>
              </div>

              <ArrowUpRight size={18} />
            </Link>

          </div>

        </section>

        <footer className="admin-footer">
          QueueFlow · Digital Queue Management System
          <span>{dashboard ? `${dashboard.todayTokens} tokens created today · ${dashboard.todayCompleted} completed` : error || "Loading dashboard data"}</span>
        </footer>

      </main>

    </div>
  );
};

export default AdminDashboard;
