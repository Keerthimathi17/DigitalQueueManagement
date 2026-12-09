
function QueueCard({ queue }) {

    return (
        <div className="queue-card">

            <div className="queue-top">

                <span className="token-number">
                    {queue.token}
                </span>

                <span className={`queue-status ${queue.status.toLowerCase()}`}>
                    {queue.status}
                </span>

            </div>

            <h3>{queue.student}</h3>

            <p>{queue.department}</p>

            <div className="queue-footer">

                <span>Service: {queue.service}</span>

                <span>{queue.time}</span>

            </div>

        </div>
    );
}

export default QueueCard;
