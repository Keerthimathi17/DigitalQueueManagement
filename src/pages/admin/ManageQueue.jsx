
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Users,
  BriefcaseBusiness,
  Building2,
  Settings,
  LogOut,
  Search,
  Bell,
  ArrowLeft,
  Play,
  Pause,
  SkipForward,
  Clock3,
  CircleCheck,
  RefreshCw,
} from "lucide-react";

const initialQueues = [
  {
    id: 1,
    department: "Accounts",
    service: "Fee Enquiry",
    waiting: 12,
    serving: "A104",
    completed: 28,
    status: "Active",
    prefix: "A",
  },
  {
    id: 2,
    department: "Examination Cell",
    service: "Hall Ticket",
    waiting: 8,
    serving: "E208",
    completed: 16,
    status: "Active",
    prefix: "E",
  },
  {
    id: 3,
    department: "Library",
    service: "Book Clearance",
    waiting: 4,
    serving: "L056",
    completed: 19,
    status: "Active",
    prefix: "L",
  },
  {
    id: 4,
    department: "Administration",
    service: "Certificate Request",
    waiting: 16,
    serving: "D119",
    completed: 11,
    status: "Paused",
    prefix: "D",
  },
];

const ManageQueue = () => {
  const [queues, setQueues] = useState(initialQueues);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const totalWaiting = queues.reduce(
    (total, queue) => total + queue.waiting,
    0
  );

  const activeQueues = queues.filter(
    (queue) => queue.status === "Active"
  ).length;

  const filteredQueues = queues.filter((queue) => {
    const matchesSearch =
      queue.department.toLowerCase().includes(search.toLowerCase()) ||
      queue.service.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || queue.status === filter;

    return matchesSearch && matchesFilter;
  });

  const toggleQueue = (id) => {
    setQueues((previousQueues) =>
      previousQueues.map((queue) =>
        queue.id === id
          ? {
              ...queue,
              status: queue.status === "Active" ? "Paused" : "Active",
            }
          : queue
      )
    );
  };

  const callNextToken = (id) => {
    setQueues((previousQueues) =>
      previousQueues.map((queue) => {
        if (queue.id !== id || queue.status !== "Active") {
          return queue;
        }

        if (queue.waiting === 0) {
          return queue;
        }

        const currentNumber = Number(
          queue.serving.replace(queue.prefix, "")
        );

        return {
          ...queue,
          serving: `${queue.prefix}${String(currentNumber + 1).padStart(3, "0")}`,
          waiting: queue.waiting - 1,
          completed: queue.completed + 1,
        };
      })
    );
  };

  const resetDemoData = () => {
    setQueues(initialQueues);
    setSearch("");
    setFilter("All");
  };

  return (
    <div className="admin-layout">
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
          <Link to="/admin-dashboard" className="admin-nav-link">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/manage-queue" className="admin-nav-link active">
            <Ticket size={19} />
            <span>Manage Queue</span>
          </Link>

          <Link to="/manage-students" className="admin-nav-link">
            <Users size={19} />
            <span>Students</span>
          </Link>

          <Link to="/manage-staff" className="admin-nav-link">
            <BriefcaseBusiness size={19} />
            <span>Staff</span>
          </Link>

          <Link to="/manage-services" className="admin-nav-link">
            <Building2 size={19} />
            <span>Services</span>
          </Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <Link to="/manage-services" className="admin-nav-link">
            <Settings size={19} />
            <span>Settings</span>
          </Link>

          <Link to="/admin-login" className="admin-nav-link">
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

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-breadcrumb">
              Workspace / Queue Management
            </p>
            <h1>Manage Queue</h1>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-top-avatar">AD</div>
          </div>
        </header>

        <div className="queue-page-content">
          <Link to="/admin-dashboard" className="queue-back-link">
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <section className="queue-page-heading">
            <div>
              <p className="admin-eyebrow">QUEUE CONTROL CENTER</p>
              <h2>Department Queues</h2>
              <p>
                Monitor waiting tokens and control service activity
                across departments.
              </p>
            </div>

            <button className="queue-reset-button" onClick={resetDemoData}>
              <RefreshCw size={16} />
              Reset demo data
            </button>
          </section>

          <section className="queue-summary-grid">
            <div className="queue-summary-card">
              <span>Total Waiting</span>
              <strong>{totalWaiting}</strong>
              <small>Tokens across all departments</small>
            </div>

            <div className="queue-summary-card">
              <span>Active Queues</span>
              <strong>{activeQueues}</strong>
              <small>Departments currently serving</small>
            </div>

            <div className="queue-summary-card">
              <span>Paused Queues</span>
              <strong>{queues.length - activeQueues}</strong>
              <small>Departments temporarily paused</small>
            </div>

            <div className="queue-summary-card">
              <span>Completed Today</span>
              <strong>
                {queues.reduce(
                  (total, queue) => total + queue.completed,
                  0
                )}
              </strong>
              <small>Sample completed tokens</small>
            </div>
          </section>

          <section className="admin-panel queue-management-panel">
            <div className="queue-toolbar">
              <div>
                <h3>All Department Queues</h3>
                <p>Manage token flow department by department</p>
              </div>

              <div className="queue-filters">
                <div className="queue-search">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Search department..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <select
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  className="queue-filter-select"
                >
                  <option value="All">All queues</option>
                  <option value="Active">Active</option>
                  <option value="Paused">Paused</option>
                </select>
              </div>
            </div>

            <div className="queue-card-list">
              {filteredQueues.map((queue) => (
                <article className="queue-department-card" key={queue.id}>
                  <div className="queue-card-top">
                    <div>
                      <h3>{queue.department}</h3>
                      <p>{queue.service}</p>
                    </div>

                    <span
                      className={`queue-live-status ${
                        queue.status === "Active" ? "active" : "paused"
                      }`}
                    >
                      <span></span>
                      {queue.status}
                    </span>
                  </div>

                  <div className="queue-card-numbers">
                    <div>
                      <small>Now Serving</small>
                      <strong className="queue-serving-number">
                        {queue.serving}
                      </strong>
                    </div>

                    <div>
                      <small>Waiting</small>
                      <strong>{queue.waiting}</strong>
                    </div>

                    <div>
                      <small>Completed</small>
                      <strong>{queue.completed}</strong>
                    </div>
                  </div>

                  <div className="queue-card-footer">
                    <span>
                      <Clock3 size={14} />
                      {queue.waiting === 0
                        ? "No tokens waiting"
                        : `${queue.waiting} people in queue`}
                    </span>

                    <div className="queue-card-actions">
                      <button
                        className="queue-action-button call"
                        onClick={() => callNextToken(queue.id)}
                        disabled={
                          queue.status !== "Active" || queue.waiting === 0
                        }
                      >
                        <SkipForward size={15} />
                        Call next
                      </button>

                      <button
                        className="queue-action-button pause"
                        onClick={() => toggleQueue(queue.id)}
                      >
                        {queue.status === "Active" ? (
                          <>
                            <Pause size={15} />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play size={15} />
                            Resume
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {filteredQueues.length === 0 && (
                <div className="queue-empty-state">
                  <Ticket size={28} />
                  <h3>No queues found</h3>
                  <p>Try another department name or status filter.</p>
                </div>
              )}
            </div>
          </section>

          <div className="queue-demo-note">
            <CircleCheck size={17} />
            <p>
              Demo mode: queue actions update this page temporarily.
              Connect the backend to manage real college tokens.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManageQueue;
