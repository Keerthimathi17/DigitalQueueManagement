
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import SystemBanner from "./components/SystemBanner";
import QueueCard from "./components/QueueCard";

import queueData from "./data/queueData";

import "./App.css";

function App() {

    return (

        <div className="app">

            {/* Navbar */}
            <Navbar />

            {/* Dynamic System Banner */}
            <SystemBanner />

            <div className="dashboard-layout">

                {/* Sidebar */}
                <Sidebar />

                {/* Main Dashboard */}
                <main className="main-content">

                    <div className="welcome-section">

                        <div>
                            <h1>Welcome Back, Admin!</h1>

                            <p>
                                Monitor and manage your college queues.
                            </p>
                        </div>

                        <button className="create-button">
                            + Generate Token
                        </button>

                    </div>

                    {/* Statistics */}
                    <div className="stats-container">

                        <div className="stat-card">
                            <p>Total Tokens Today</p>
                            <h2>156</h2>
                            <span>Today's registrations</span>
                        </div>

                        <div className="stat-card">
                            <p>Waiting Students</p>
                            <h2>24</h2>
                            <span>Students in queue</span>
                        </div>

                        <div className="stat-card">
                            <p>Completed</p>
                            <h2>129</h2>
                            <span>Services completed</span>
                        </div>

                    </div>

                    {/* Queue Section */}
                    <div className="queue-heading">

                        <div>
                            <h2>Current Queue</h2>

                            <p>
                                Track student tokens and service status.
                            </p>
                        </div>

                    </div>

                    {/* Reusable Queue Cards */}
                    <div className="queue-container">

                        {queueData.map((queue) => (

                            <QueueCard
                                key={queue.id}
                                queue={queue}
                            />

                        ))}

                    </div>

                </main>

            </div>

        </div>
    );
}

export default App;
