
import { useEffect, useState } from "react";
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
  UserRound,
  UserCheck,
  UserX,
  Mail,
} from "lucide-react";
import { apiRequest, logout } from "../../services/api";

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loadError, setLoadError] = useState("");

  const loadStudents = () => apiRequest("/admin/students")
    .then((items) => setStudents(items.map((student) => ({
      ...student,
      id: student._id,
      registerNo: student.registerNumber || "—",
      year: student.year ? `${student.year}${student.year === "1" ? "st" : student.year === "2" ? "nd" : student.year === "3" ? "rd" : "th"} Year` : "—",
      status: student.isActive ? "Active" : "Inactive"
    }))))
    .catch((error) => setLoadError(error.message));

  useEffect(() => {
    loadStudents();
  }, []);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const activeCount = students.filter(
    (student) => student.status === "Active"
  ).length;

  const inactiveCount = students.length - activeCount;

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(searchText) ||
      student.registerNo.toLowerCase().includes(searchText) ||
      student.email.toLowerCase().includes(searchText);

    const matchesDepartment =
      departmentFilter === "All" ||
      student.department === departmentFilter;

    const matchesStatus =
      statusFilter === "All" || student.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const toggleStudentStatus = async (student) => {
    const isActive = student.status !== "Active";
    if (!isActive && !window.confirm(`Deactivate ${student.name}'s account?`)) return;
    try {
      await apiRequest(`/admin/users/${student.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive })
      });
      await loadStudents();
    } catch (error) {
      setLoadError(error.message);
    }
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

          <Link to="/manage-students" className="admin-nav-link active">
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

          <Link to="/admin-login" className="admin-nav-link" onClick={() => { logout().catch(() => {}); }}>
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
              Workspace / Student Management
            </p>
            <h1>Manage Students</h1>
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
              <h2>Student Directory</h2>
              <p>
                View student records and manage their portal access.
              </p>
            </div>
          </section>

          <section className="student-summary-grid">
            <div className="student-summary-card">
              <div className="student-summary-icon">
                <UserRound size={20} />
              </div>
              <div>
                <span>Total Students</span>
                <strong>{students.length}</strong>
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
                <h3>Registered Students</h3>
                <p>
                  Showing {filteredStudents.length} of {students.length} records
                </p>
              </div>
            </div>

            <div className="student-filter-bar">
              <div className="queue-search student-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search name, register number or email..."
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
                <option value="EEE">EEE</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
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
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Register Number</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Account Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-name-cell">
                          <div className="student-table-avatar">
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <strong>{student.name}</strong>
                            <span>
                              <Mail size={12} />
                              {student.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="student-register">
                        {student.registerNo}
                      </td>

                      <td>{student.department}</td>

                      <td>{student.year}</td>

                      <td>
                        <span
                          className={`student-account-status ${
                            student.status === "Active"
                              ? "student-active"
                              : "student-inactive"
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={`student-toggle-button ${
                            student.status === "Active"
                              ? "deactivate"
                              : "activate"
                          }`}
                          onClick={() => toggleStudentStatus(student)}
                        >
                          {student.status === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredStudents.length === 0 && (
                <div className="queue-empty-state">
                  <Users size={28} />
                  <h3>{loadError ? "Unable to load students" : "No students found"}</h3>
                  <p>{loadError || "Try changing your search or filters."}</p>
                </div>
              )}
            </div>
          </section>

          <div className="queue-demo-note">
            <UserCheck size={17} />
            <p>
              Account status is enforced by the backend on authenticated requests.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManageStudents;
