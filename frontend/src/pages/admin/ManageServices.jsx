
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
  Plus,
  Pencil,
  Power,
  X,
  Save,
  Trash2,
} from "lucide-react";
import { apiRequest, logout } from "../../services/api";

const emptyForm = {
  name: "",
  department: "Accounts",
  description: "",
};

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadServices = () => apiRequest("/services?includeInactive=true")
    .then((items) => setServices(items.map((service) => ({
      ...service,
      id: service._id,
      status: service.isActive ? "Active" : "Inactive"
    }))))
    .catch((error) => setLoadError(error.message));

  useEffect(() => {
    loadServices();
  }, []);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const activeCount = services.filter(
    (service) => service.status === "Active"
  ).length;

  const inactiveCount = services.length - activeCount;

  const filteredServices = services.filter((service) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      service.name.toLowerCase().includes(searchText) ||
      service.department.toLowerCase().includes(searchText) ||
      service.description.toLowerCase().includes(searchText);

    const matchesDepartment =
      departmentFilter === "All" ||
      service.department === departmentFilter;

    const matchesStatus =
      statusFilter === "All" || service.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (service) => {
    setEditingId(service.id);
    setFormData({
      name: service.name,
      department: service.department,
      description: service.description,
    });
    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedName || !trimmedDescription) {
      setFormError("Please enter both a service name and description.");
      return;
    }

    const duplicate = services.some(
      (service) =>
        service.id !== editingId &&
        service.name.toLowerCase() === trimmedName.toLowerCase() &&
        service.department === formData.department
    );

    if (duplicate) {
      setFormError("This service already exists in the selected department.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest(editingId !== null ? `/services/${editingId}` : "/services", {
        method: editingId !== null ? "PATCH" : "POST",
        body: JSON.stringify({
          name: trimmedName,
          department: formData.department,
          description: trimmedDescription
        })
      });
      await loadServices();
      closeForm();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleServiceStatus = async (service) => {
    const isActive = service.status !== "Active";
    if (!isActive && !window.confirm(`Deactivate ${service.name}? New tokens will no longer be accepted.`)) return;
    try {
      await apiRequest(`/services/${service.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive })
      });
      await loadServices();
    } catch (error) {
      setLoadError(error.message);
    }
  };

  const deleteService = async (service) => {
    if (!window.confirm(`Delete ${service.name}? Services with token history will be deactivated instead.`)) return;
    try {
      await apiRequest(`/services/${service.id}`, { method: "DELETE" });
      await loadServices();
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

          <Link to="/manage-students" className="admin-nav-link">
            <Users size={19} />
            <span>Students</span>
          </Link>

          <Link to="/manage-staff" className="admin-nav-link">
            <BriefcaseBusiness size={19} />
            <span>Staff</span>
          </Link>

          <Link to="/manage-services" className="admin-nav-link active">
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
              Workspace / Service Management
            </p>
            <h1>Manage Services</h1>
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
              <p className="admin-eyebrow">CAMPUS SERVICE CONFIGURATION</p>
              <h2>Service Directory</h2>
              <p>
                Add and manage the services available for token requests.
              </p>
            </div>

            <button className="service-add-button" onClick={openAddForm}>
              <Plus size={17} />
              Add Service
            </button>
          </section>

          <section className="student-summary-grid">
            <div className="student-summary-card">
              <div className="student-summary-icon">
                <Building2 size={20} />
              </div>
              <div>
                <span>Total Services</span>
                <strong>{services.length}</strong>
              </div>
            </div>

            <div className="student-summary-card">
              <div className="student-summary-icon active-icon">
                <Power size={20} />
              </div>
              <div>
                <span>Active Services</span>
                <strong>{activeCount}</strong>
              </div>
            </div>

            <div className="student-summary-card">
              <div className="student-summary-icon inactive-icon">
                <Power size={20} />
              </div>
              <div>
                <span>Inactive Services</span>
                <strong>{inactiveCount}</strong>
              </div>
            </div>
          </section>

          <section className="admin-panel service-directory-panel">
            <div className="student-directory-heading">
              <div>
                <h3>Available Campus Services</h3>
                <p>
                  Showing {filteredServices.length} of {services.length} services
                </p>
              </div>
            </div>

            <div className="student-filter-bar">
              <div className="queue-search student-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search service or department..."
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

            <div className="service-table-wrap">
              <table className="student-table service-table">
                <thead>
                  <tr>
                    <th>Service Name</th>
                    <th>Department</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredServices.map((service) => (
                    <tr key={service.id}>
                      <td className="service-name-cell">
                        <strong>{service.name}</strong>
                      </td>

                      <td>{service.department}</td>

                      <td className="service-description-cell">
                        {service.description}
                      </td>

                      <td>
                        <span
                          className={`student-account-status ${
                            service.status === "Active"
                              ? "student-active"
                              : "student-inactive"
                          }`}
                        >
                          {service.status}
                        </span>
                      </td>

                      <td>
                        <div className="service-action-group">
                          <button
                            className="service-edit-button"
                            onClick={() => openEditForm(service)}
                            title="Edit service"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            className={`service-toggle-button ${
                              service.status === "Active"
                                ? "service-disable"
                                : "service-enable"
                            }`}
                            onClick={() => toggleServiceStatus(service)}
                            title={
                              service.status === "Active"
                                ? "Deactivate service"
                                : "Activate service"
                            }
                          >
                            <Power size={15} />
                          </button>
                          <button
                            className="service-toggle-button service-disable"
                            onClick={() => deleteService(service)}
                            title="Delete service"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredServices.length === 0 && (
                <div className="queue-empty-state">
                  <Building2 size={28} />
                  <h3>{loadError ? "Unable to load services" : "No services found"}</h3>
                  <p>{loadError || "Create a service or change your search and filters."}</p>
                </div>
              )}
            </div>
          </section>

          <div className="queue-demo-note">
            <Building2 size={17} />
            <p>
              Service changes are saved to the QueueFlow database.
            </p>
          </div>
        </div>
      </main>

      {showForm && (
        <div className="service-modal-overlay">
          <div
            className="service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
          >
            <div className="service-modal-heading">
              <div>
                <p className="admin-eyebrow">SERVICE CONFIGURATION</p>
                <h2 id="service-modal-title">
                  {editingId !== null ? "Edit Service" : "Add New Service"}
                </h2>
              </div>

              <button
                className="service-modal-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="service-name">Service Name</label>
              <input
                id="service-name"
                type="text"
                placeholder="Example: Bonafide Certificate"
                value={formData.name}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    name: event.target.value,
                  })
                }
              />

              <label htmlFor="service-department">Department</label>
              <select
                id="service-department"
                value={formData.department}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    department: event.target.value,
                  })
                }
              >
                <option value="Accounts">Accounts</option>
                <option value="Examination Cell">Examination Cell</option>
                <option value="Library">Library</option>
                <option value="Administration">Administration</option>
              </select>

              <label htmlFor="service-description">Description</label>
              <textarea
                id="service-description"
                rows="3"
                placeholder="Briefly describe what this service provides..."
                value={formData.description}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    description: event.target.value,
                  })
                }
              />

              {formError && (
                <p className="service-form-error">{formError}</p>
              )}

              <div className="service-modal-actions">
                <button
                  type="button"
                  className="service-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="service-save-button" disabled={saving}>
                  <Save size={16} />
                  {saving ? "Saving..." : editingId !== null ? "Save Changes" : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageServices;
