
function Navbar() {

    return (
        <nav className="navbar">

            {/* Application Branding */}
            <div className="brand">
                <div className="brand-icon">Q</div>

                <h2>
                    Queue<span>Flow</span>
                </h2>
            </div>

            {/* Search Bar */}
            <div className="search-box">
                <input
                    type="text"
                    placeholder="Search students or tokens..."
                />
            </div>

            {/* Admin Profile */}
            <div className="profile">

                <button className="notification">
                    🔔
                </button>

                <div className="avatar">A</div>

                <div className="profile-info">
                    <strong>Admin</strong>
                    <small>College Administrator</small>
                </div>

            </div>

        </nav>
    );
}

export default Navbar;
