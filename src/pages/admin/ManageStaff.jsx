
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
  ArrowLeft,
  UserCheck,
  UserX,
  Mail,
  Phone,
} from "lucide-react";

const initialStaff = [
  {
    id: 1,
    name: "Ramesh Kumar",
    staffId: "STF001",
    email: "ramesh.k@college.edu",
    phone: "9876543210",
    department: "Accounts",
    designation: "Office Assistant",
    status: "Active",
  },
  {
    id: 2,
    name: "Meena Devi",
    staffId: "STF002",
    email: "meena.d@college.edu",
    phone: "9876543211",
    department: "Examination Cell",
    designation: "Exam Assistant",
    status: "Active",
  },
  {
    id: 3,
    name: "Suresh B",
    staffId: "STF003",
    email: "suresh.b@college.edu",
    phone: "9876543212",
    department: "Library",
    designation: "Librarian",
    status: "Inactive",
  },
  {
    id: 4,
    name: "Lakshmi R",
    staffId: "STF004",
    email: "lakshmi.r@college.edu",
    phone: "9876543213",
    department: "Administration",
    designation: "Administrative Assistant",
    status: "Active",
  },
  {
    id: 5,
    name: "Prakash M",
    staffId: "STF005",
    email: "prakash.m@college.edu",
    phone: "9876543214",
    department: "Accounts",
    designation: "Accounts Assistant",
    status: "Active",
  },
  {
    id: 6,
    name: "Anitha S",
    staffId: "STF006",
    email: "anitha.s@college.edu",
    phone: "9876543215",
    department: "Library",
    designation: "Library Assistant",
    status: "Inactive",
  },
];

const ManageStaff = () => {
  const [staff, setStaff] = useState(initialStaff);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const activeCount = staff.filter(
    (member) => member.status === "Active"
  ).length;

  const inactiveCount = staff.length - activeCount;

  const filteredStaff = staff.filter((member) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      member.name.toLowerCase().includes(searchText) ||
      member.staffId.toLowerCase().includes(searchText) ||
      member.email.toLowerCase().includes(searchText);

    const matchesDepartment =
      departmentFilter === "All" ||
      member.department === departmentFilter;

    const matchesStatus =
      statusFilter === "All" || member.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const toggleStaffStatus = (id) => {
    setStaff((previousStaff) =>
      previousStaff.map((member) =>
        member.id === id
          ? {
              ...member,
              status: member.status === "Active" ? "Inactive" : "Active",
            }
          : member
      )
    );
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

          <Link to="/manage-queue" className="admin-nav-link">
            <Ticket size={19} />
            <span>Manage Queue</span>
          </Link>

          <Link to="/manage-students" className="admin-nav-link">
            <Users size={19} />
            <span>Students</span>
          </Link>

          <Link to="/manage-staff" className="admin-nav-link active">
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
              Workspace / Staff Management
            </p>
            <h1>Manage Staff</h1>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-top-avatar">AD</div>
          </div>
        </header>

        <div className="manage-students-content">
          <Link to="/admin-dashboard" className="queue-back-link">
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <section className="queue-page-heading">
            <div>
              <p className="admin-eyebrow">ACCOUNT MANAGEMENT</p>
              <h2>Staff Directory</h2>
              <p>
                View staff records and manage their portal access.
              </p>
            </div>
          </section>

          <section className="student-summary-grid">
            <div className="student-summary-card">
              <div className="student-summary-icon">
                <BriefcaseBusiness size={20} />
              </div>
              <div>
                <span>Total Staff</span>
                <strong>{staff.length}</strong>
              </div>
            </div>

            <div className="student-summary-card">
              <div className="student-summary-icon active-icon">
                <UserCheck size={20} />
              </div>
              <div>
                <span>Active Accounts</span>
                <strong>{activeCount}</strong>
              </div>
            </div>

            <div className="student-summary-card">
              <div className="student-summary-icon inactive-icon">
                <UserX size={20} />
              </div>
              <div>
                <span>Inactive Accounts</span>
                <strong>{inactiveCount}</strong>
              </div>
            </div>
          </section>

          <section className="admin-panel student-directory-panel">
            <div className="student-directory-heading">
              <div>
                <h3>Registered Staff</h3>
                <p>
                  Showing {filteredStaff.length} of {staff.length} records
                </p>
              </div>
            </div>

            <div className="student-filter-bar">
              <div className="queue-search student-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search name, staff ID or email..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                className="queue-filter-select"
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(event.target.value)
                }
              >
                <option value="All">All departments</option>
                <option value="Accounts">Accounts</option>
                <option value="Examination Cell">Examination Cell</option>
                <option value="Library">Library</option>
                <option value="Administration">Administration</option>
              </select>

              <select
                className="queue-filter-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="student-table-wrap">
              <table className="student-table staff-table">
                <thead>
                  <tr>
                    <th>Staff Member</th>
                    <th>Staff ID</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStaff.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <div className="student-name-cell">
                          <div className="student-table-avatar">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <strong>{member.name}</strong>
                            <span>
                              <Mail size={12} />
                              {member.email}
                            </span>
                            <span>
                              <Phone size={12} />
                              {member.phone}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="student-register">
                        {member.staffId}
                      </td>

                      <td>{member.department}</td>

                      <td>{member.designation}</td>

                      <td>
                        <span
                          className={`student-account-status ${
                            member.status === "Active"
                              ? "student-active"
                              : "student-inactive"
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={`student-toggle-button ${
                            member.status === "Active"
                              ? "deactivate"
                              : "activate"
                          }`}
                          onClick={() => toggleStaffStatus(member.id)}
                        >
                          {member.status === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredStaff.length === 0 && (
                <div className="queue-empty-state">
                  <BriefcaseBusiness size={28} />
                  <h3>No staff members found</h3>
                  <p>Try changing your search or filters.</p>
                </div>
              )}
            </div>
          </section>

          <div className="queue-demo-note">
            <UserCheck size={17} />
            <p>
              Demo mode: staff account changes are temporary and reset
              when the page is refreshed.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManageStaff;
