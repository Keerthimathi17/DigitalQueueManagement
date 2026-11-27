
function Sidebar() {

    const menuItems = [
        { icon: "▦", name: "Dashboard" },
        { icon: "🎫", name: "Manage Queue" },
        { icon: "＋", name: "Generate Token" },
        { icon: "♙", name: "Students" },
        { icon: "▤", name: "Service History" },
        { icon: "⚙", name: "Settings" }
    ];

    return (
        <aside className="sidebar">

            <p className="menu-title">MAIN MENU</p>

            {menuItems.map((item, index) => (

                <div
                    key={item.name}
                    className={`menu-item ${
                        index === 0 ? "active" : ""
                    }`}
                >
                    <span>{item.icon}</span>
                    {item.name}
                </div>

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
