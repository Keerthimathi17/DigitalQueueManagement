
import React from "react";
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
  CircleAlert,
  MoreHorizontal,
  Plus,
  Activity,
} from "lucide-react";

const queueData = [
  {
    department: "Accounts",
    service: "Fee Enquiry",
    waiting: 12,
    serving: "A104",
    status: "Busy",
  },
  {
    department: "Examination Cell",
    service: "Hall Ticket",
    waiting: 8,
    serving: "E208",
    status: "Normal",
  },
  {
    department: "Library",
    service: "Book Clearance",
    waiting: 4,
    serving: "L056",
    status: "Normal",
  },
  {
    department: "Administration",
    service: "Certificate Request",
    waiting: 16,
    serving: "D119",
    status: "Busy",
  },
];

const activityData = [
  {
    title: "New token generated",
    detail: "Accounts · Fee Enquiry",
    time: "2 minutes ago",
    icon: Ticket,
  },
  {
    title: "Queue service completed",
    detail: "Library · Book Clearance",
    time: "8 minutes ago",
    icon: CheckCircle2,
  },
  {
    title: "New student registered",
    detail: "Student account created",
    time: "15 minutes ago",
    icon: Users,
  },
  {
    title: "Queue waiting increased",
    detail: "Administration · 16 waiting",
    time: "22 minutes ago",
    icon: CircleAlert,
  },
];

const AdminDashboard = () => {
  const location = useLocation();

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
              FRIDAY, NOVEMBER 27, 2026
            </p>

            <h2>Good evening, Administrator</h2>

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
            <h2>2,480</h2>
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
            <h2>86</h2>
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
            <h2>4</h2>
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
            <h2>40</h2>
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
                    <tr key={item.department}>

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
                            item.status === "Busy" ? "busy" : "normal"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                    </tr>
                  ))}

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
          <span>Frontend demonstration</span>
        </footer>

      </main>

    </div>
  );
};

export default AdminDashboard;
