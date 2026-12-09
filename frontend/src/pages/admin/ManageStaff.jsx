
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
  UserCheck,
  UserX,
  Mail,
  Phone,
  Plus,
  X,
  Pencil,
} from "lucide-react";
import { apiRequest, logout } from "../../services/api";

const ManageStaff = () => {
  const [staff, setStaff] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    password: "",
    department: "Accounts",
    phone: ""
  });

  const loadStaff = () => apiRequest("/admin/staff")
    .then((items) => setStaff(items.map((member) => ({
      ...member,
      id: member._id,
      staffId: member.registerNumber || member._id.slice(-8).toUpperCase(),
      designation: "Staff",
      status: member.isActive ? "Active" : "Inactive"
    }))))
    .catch((error) => setLoadError(error.message));

  useEffect(() => {
    loadStaff();
  }, []);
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

  const toggleStaffStatus = async (member) => {
    const isActive = member.status !== "Active";
    if (!isActive && !window.confirm(`Deactivate ${member.name}'s account?`)) return;
    try {
      await apiRequest(`/admin/users/${member.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive })
      });
      await loadStaff();
    } catch (error) {
      setLoadError(error.message);
    }
  };

  const createStaff = async (event) => {
    event.preventDefault();
    setSaving(true);
    setLoadError("");
    try {
      await apiRequest(editingId ? `/admin/users/${editingId}` : "/admin/staff", {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(editingId
          ? { name: newStaff.name, email: newStaff.email, department: newStaff.department, phone: newStaff.phone }
          : newStaff)
      });
      setShowCreateForm(false);
      setEditingId(null);
      setNewStaff({ name: "", email: "", password: "", department: "Accounts", phone: "" });
      await loadStaff();
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const editStaff = (member) => {
    setEditingId(member.id);
    setNewStaff({
      name: member.name,
      email: member.email,
      password: "",
      department: member.department || "Accounts",
      phone: member.phone || ""
    });
    setLoadError("");
    setShowCreateForm(true);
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
            <button type="button" className="service-add-button" onClick={() => {
              setEditingId(null);
              setNewStaff({ name: "", email: "", password: "", department: "Accounts", phone: "" });
              setLoadError("");
              setShowCreateForm(true);
            }}>
              <Plus size={17} />
              Add Staff
            </button>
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
                          onClick={() => toggleStaffStatus(member)}
                        >
                          {member.status === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                        <button type="button" className="service-edit-button" onClick={() => editStaff(member)} title="Edit staff">
                          <Pencil size={14} /> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredStaff.length === 0 && (
                <div className="queue-empty-state">
                  <BriefcaseBusiness size={28} />
                  <h3>{loadError ? "Unable to load staff members" : "No staff members found"}</h3>
                  <p>{loadError || "Try changing your search or filters."}</p>
                </div>
              )}
            </div>
          </section>

          <div className="queue-demo-note">
            <UserCheck size={17} />
            <p>
              Account status and department access are enforced by the backend.
            </p>
          </div>
        </div>
      </main>
      {showCreateForm && (
        <div className="service-modal-overlay">
          <div className="service-modal" role="dialog" aria-modal="true" aria-labelledby="create-staff-title">
            <div className="service-modal-heading">
              <div>
                <p className="admin-eyebrow">ACCOUNT MANAGEMENT</p>
                <h2 id="create-staff-title">{editingId ? "Update Staff Account" : "Create Staff Account"}</h2>
              </div>
              <button type="button" className="service-modal-close" onClick={() => { setShowCreateForm(false); setEditingId(null); }} aria-label="Close form">
                <X size={19} />
              </button>
            </div>
            <form onSubmit={createStaff}>
              <label htmlFor="staff-name">Full name</label>
              <input id="staff-name" required value={newStaff.name} onChange={(event) => setNewStaff({ ...newStaff, name: event.target.value })} />
              <label htmlFor="staff-email">Email</label>
              <input id="staff-email" type="email" required value={newStaff.email} onChange={(event) => setNewStaff({ ...newStaff, email: event.target.value })} />
              {!editingId && (
                <>
                  <label htmlFor="staff-password">Temporary password (8+ characters)</label>
                  <input id="staff-password" type="password" minLength={8} required value={newStaff.password} onChange={(event) => setNewStaff({ ...newStaff, password: event.target.value })} />
                </>
              )}
              <label htmlFor="staff-department">Department</label>
              <select id="staff-department" value={newStaff.department} onChange={(event) => setNewStaff({ ...newStaff, department: event.target.value })}>
                <option>Accounts</option>
                <option>Examination Cell</option>
                <option>Library</option>
                <option>Administration</option>
              </select>
              <label htmlFor="staff-phone">Phone</label>
              <input id="staff-phone" value={newStaff.phone} onChange={(event) => setNewStaff({ ...newStaff, phone: event.target.value })} />
              {loadError && <p className="service-form-error" role="alert">{loadError}</p>}
              <div className="service-modal-actions">
                <button type="button" className="service-cancel-button" onClick={() => { setShowCreateForm(false); setEditingId(null); }}>Cancel</button>
                <button type="submit" className="service-save-button" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Create account"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStaff;
