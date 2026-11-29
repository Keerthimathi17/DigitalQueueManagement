
import React from "react";
import { Link, useLocation } from "react-router-dom";

function Sidebar() {
    const location = useLocation();

    const menuItems = [
        { icon: "▦", name: "Dashboard", path: "/admin-dashboard" },
        { icon: "🎫", name: "Manage Queue", path: "/manage-queue" },
        { icon: "＋", name: "Generate Token", path: "/generate-token" },
        { icon: "♙", name: "Students", path: "/manage-students" },
        { icon: "▤", name: "Service History", path: "/token-history" },
        { icon: "🔔", name: "Notifications", path: "/notifications" },
        { icon: "⚙", name: "Settings", path: "/settings" }
    ];

    return (
        <aside className="sidebar">

            <p className="menu-title">MAIN MENU</p>

            {menuItems.map((item) => (
                <Link
                    key={item.name}
                    to={item.path}
                    className={`menu-item ${
                        location.pathname === item.path ? "active" : ""
                    }`}
                >
                    <span>{item.icon}</span>
                    {item.name}
                </Link>
            ))}

            <div className="sidebar-bottom">
                <h4>Smart Campus</h4>
                <p>
                    Manage student queues efficiently.
                </p>
            </div>

        </aside>
    );
}

export default Sidebar;
