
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
  Plus,
  Pencil,
  Power,
  X,
  Save,
} from "lucide-react";

const initialServices = [
  {
    id: 1,
    name: "Fee Enquiry",
    department: "Accounts",
    description: "Student fee details and payment-related enquiries",
    status: "Active",
  },
  {
    id: 2,
    name: "Fee Payment",
    department: "Accounts",
    description: "Assistance with fee payment and receipts",
    status: "Active",
  },
  {
    id: 3,
    name: "Hall Ticket",
    department: "Examination Cell",
    description: "Hall ticket collection and related queries",
    status: "Active",
  },
  {
    id: 4,
    name: "Exam Registration",
    department: "Examination Cell",
    description: "Examination registration and application support",
    status: "Active",
  },
  {
    id: 5,
    name: "Book Clearance",
    department: "Library",
    description: "Book return and library clearance requests",
    status: "Active",
  },
  {
    id: 6,
    name: "Book Renewal",
    department: "Library",
    description: "Library book renewal assistance",
    status: "Inactive",
  },
  {
    id: 7,
    name: "Certificate Request",
    department: "Administration",
    description: "Request bonafide and other college certificates",
    status: "Active",
  },
  {
    id: 8,
    name: "General Enquiry",
    department: "Administration",
    description: "General administrative support and enquiries",
    status: "Active",
  },
];

const emptyForm = {
  name: "",
  department: "Accounts",
  description: "",
};

const ManageServices = () => {
  const [services, setServices] = useState(initialServices);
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

  const handleSubmit = (event) => {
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

    if (editingId !== null) {
      setServices((previousServices) =>
        previousServices.map((service) =>
          service.id === editingId
            ? {
                ...service,
                name: trimmedName,
                department: formData.department,
                description: trimmedDescription,
              }
            : service
        )
      );
    } else {
      setServices((previousServices) => [
        ...previousServices,
        {
          id: Date.now(),
          name: trimmedName,
          department: formData.department,
          description: trimmedDescription,
          status: "Active",
        },
      ]);
    }

    closeForm();
  };

  const toggleServiceStatus = (id) => {
    setServices((previousServices) =>
      previousServices.map((service) =>
        service.id === id
          ? {
              ...service,
              status: service.status === "Active" ? "Inactive" : "Active",
            }
          : service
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
                            onClick={() => toggleServiceStatus(service.id)}
                            title={
                              service.status === "Active"
                                ? "Deactivate service"
                                : "Activate service"
                            }
                          >
                            <Power size={15} />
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
                  <h3>No services found</h3>
                  <p>Try changing your search or filters.</p>
                </div>
              )}
            </div>
          </section>

          <div className="queue-demo-note">
            <Building2 size={17} />
            <p>
              Demo mode: service changes are stored only in the current
              page session. Backend integration will provide permanent storage.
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

                <button type="submit" className="service-save-button">
                  <Save size={16} />
                  {editingId !== null ? "Save Changes" : "Add Service"}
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
