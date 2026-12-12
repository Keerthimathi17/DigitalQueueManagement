
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  LockKeyhole,
  Bell,
  Save,
  ShieldCheck,
  Eye,
  EyeOff,
  Clock3,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const rolePreferences = {
  student: {
    tokenUpdates: true,
    queueAlerts: true,
    announcements: false,
    emailNotifications: true,
  },
  staff: {
    tokenUpdates: true,
    queueAlerts: true,
    announcements: true,
    emailNotifications: true,
  },
  admin: {
    tokenUpdates: true,
    queueAlerts: false,
    announcements: true,
    emailNotifications: true,
  },
};

const Settings = () => {
  const navigate = useNavigate();

  const role = (
    localStorage.getItem("queueflowRole") || "student"
  ).toLowerCase();

  const defaultPreferences =
    rolePreferences[role] || rolePreferences.student;

  const [profile, setProfile] = useState({ name: "", email: "", registerNumber: "", department: "", phone: "", year: "" });
  const [loadError, setLoadError] = useState("");
  const [averageServiceTime, setAverageServiceTime] = useState("10");

  useEffect(() => {
    apiRequest("/user/profile")
      .then(({ user }) => setProfile(user))
      .catch((error) => setLoadError(error.message));
  }, []);

  useEffect(() => {
    if (role !== "admin") return;
    apiRequest("/admin/settings")
      .then((settings) => setAverageServiceTime(String(settings.averageServiceTimeMinutes)))
      .catch((error) => setLoadError(error.message));
  }, [role]);

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem(`queueflowPreferences_${role}`);
    if (!saved) return defaultPreferences;
    try {
      return JSON.parse(saved);
    } catch {
      return defaultPreferences;
    }
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value,
    });
  };

  const toggleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSave = async () => {
    try {
      const { user } = await apiRequest("/user/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          department: profile.department,
          phone: profile.phone,
          year: profile.year
        })
      });
      setProfile(user);
      setMessage("Your profile has been saved.");
    } catch (error) {
      setLoadError(error.message);
      return;
    }
    localStorage.setItem(
      `queueflowPreferences_${role}`,
      JSON.stringify(notifications)
    );

    setTimeout(() => setMessage(""), 3000);
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();

    if (
      !passwords.current ||
      !passwords.newPassword ||
      !passwords.confirm
    ) {
      setMessage("Please fill in all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      setMessage("New password and confirmation do not match.");
      return;
    }

    apiRequest("/user/password", {
      method: "PATCH",
      body: JSON.stringify({
        currentPassword: passwords.current,
        newPassword: passwords.newPassword
      })
    }).then(() => {
      setMessage("Password updated successfully.");
      setPasswords({ current: "", newPassword: "", confirm: "" });
    }).catch((error) => setMessage(error.message));
  };

  const handleQueueSettingsSave = async () => {
    const value = Number(averageServiceTime);
    if (!Number.isFinite(value) || value <= 0) {
      setLoadError("Average service time must be a positive number.");
      return;
    }
    try {
      const settings = await apiRequest("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({ averageServiceTimeMinutes: value })
      });
      setAverageServiceTime(String(settings.averageServiceTimeMinutes));
      setLoadError("");
      setMessage("Queue settings have been saved.");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setLoadError(error.message);
    }
  };

  const preferenceItems = [
    {
      key: "tokenUpdates",
      title: "Token Updates",
      description: "Receive updates when a token is generated or completed.",
    },
    {
      key: "queueAlerts",
      title: "Queue Position Alerts",
      description: "Receive alerts about queue activity.",
    },
    {
      key: "announcements",
      title: "Campus Announcements",
      description: "Receive important department announcements.",
    },
    {
      key: "emailNotifications",
      title: "Email Notifications",
      description: "Receive important updates through email.",
    },
  ];

  return (
    <div className="settings-page">
      <div className="settings-header">
        <button className="settings-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          Back
        </button>

        <div>
          <p className="settings-eyebrow">QUEUEFLOW / PREFERENCES</p>
          <h1>Settings</h1>
          <p className="settings-subtitle">
            Manage your {role} account details and application preferences.
          </p>
        </div>
      </div>

      {message && (
        <div className="settings-message">
          {message}
        </div>
      )}
      {loadError && <p role="alert">{loadError}</p>}

      <div className="settings-layout">
        {role === "admin" && (
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-section-icon">
                <Clock3 size={20} />
              </div>
              <div>
                <h2>Estimated Waiting Time</h2>
                <p>Set the average minutes required to serve one token.</p>
              </div>
            </div>

            <div className="settings-field">
              <label>Average service time (minutes)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={averageServiceTime}
                onChange={(event) => setAverageServiceTime(event.target.value)}
              />
            </div>

            <button className="password-update-button" type="button" onClick={handleQueueSettingsSave}>
              Save Queue Settings
            </button>
          </section>
        )}

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-section-icon">
              <User size={20} />
            </div>
            <div>
              <h2>Personal Information</h2>
              <p>Update your basic account details.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field">
              <label>Full Name</label>
              <input
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                value={profile.email}
                disabled
              />
            </div>

            <div className="settings-field">
              <label>
                {role === "student"
                  ? "Register Number"
                  : role === "staff"
                  ? "Staff ID"
                  : "Admin ID"}
              </label>
              <input
                name="registerNo"
                value={profile.registerNumber || ""}
                disabled
              />
            </div>

            <div className="settings-field">
              <label>Department</label>
              <input
                name="department"
                value={profile.department}
                onChange={handleProfileChange}
              />
            </div>
            <div className="settings-field">
              <label>Phone</label>
              <input
                name="phone"
                value={profile.phone || ""}
                onChange={handleProfileChange}
              />
            </div>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-section-icon">
              <LockKeyhole size={20} />
            </div>
            <div>
              <h2>Change Password</h2>
              <p>Keep your account secure with a strong password.</p>
            </div>
          </div>

          <form onSubmit={handlePasswordUpdate}>
            <div className="settings-field">
              <label>Current Password</label>
              <input
                type="password"
                name="current"
                value={passwords.current}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
              />
            </div>

            <div className="settings-field">
              <label>New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="settings-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirm"
                value={passwords.confirm}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
              />
            </div>

            <button className="password-update-button" type="submit">
              Update Password
            </button>
          </form>
        </section>

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-section-icon">
              <Bell size={20} />
            </div>
            <div>
              <h2>Notification Preferences</h2>
              <p>Choose which updates you want to receive.</p>
            </div>
          </div>

          <div className="settings-preference-list">
            {preferenceItems.map((item) => (
              <div className="settings-preference" key={item.key}>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <button
                  type="button"
                  className={`settings-toggle ${
                    notifications[item.key] ? "enabled" : ""
                  }`}
                  onClick={() => toggleNotification(item.key)}
                  aria-label={`Toggle ${item.title}`}
                  aria-pressed={notifications[item.key]}
                >
                  <span></span>
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="settings-security-note">
          <ShieldCheck size={22} />
          <div>
            <h3>Your account security matters</h3>
            <p>
              Never share your password or account credentials with anyone.
            </p>
          </div>
        </section>

        <div className="settings-save-area">
          <button className="settings-save-button" onClick={handleSave}>
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
