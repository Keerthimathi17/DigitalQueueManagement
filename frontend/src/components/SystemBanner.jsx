
import { useState, useEffect } from "react";

function SystemBanner() {

    const [time, setTime] = useState(new Date());

    useEffect(() => {

        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);

    }, []);

    return (
        <div className="system-banner">

            <div className="system-status">
                <span className="status-dot"></span>
                Queue System Operational
            </div>

            <div className="system-time">
                Last Updated: {time.toLocaleTimeString()}
            </div>

        </div>
    );
}

export default SystemBanner;
