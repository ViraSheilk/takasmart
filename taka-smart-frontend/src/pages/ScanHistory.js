import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ScanHistory.css";

function ScanHistory() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("You must be logged in to view history.");
            setLoading(false);
            return;
        }

        axios.get("http://localhost:5000/api/scan/history", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then((res) => {
                setHistory(res.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error fetching history:", err);
                setError("Failed to fetch scan history.");
                setLoading(false);
            });
    }, []);

    const totalPoints = history.reduce(
        (sum, scan) => sum + scan.points_awarded,
        0
    );

    const getUserLevel = (points) => {
        if (points >= 300) return "🌍 Eco Champion";
        if (points >= 150) return "🌿 Green Advocate";
        if (points >= 50) return "♻️ Eco Starter";
        return "🌱 Beginner";
    };

    const userLevel = getUserLevel(totalPoints);

    const scansPerDay = {};
    history.forEach((scan) => {
        const date = new Date(scan.created_at).toLocaleDateString();
        scansPerDay[date] = (scansPerDay[date] || 0) + 1;
    });

    if (loading) {
        return <div className="history-container"><h2>Loading...</h2></div>;
    }

    if (error) {
        return <div className="history-container error">{error}</div>;
    }

    return (
        <div className="history-container">
            <h1>Scan History</h1>

            {/* Summary Section */}
            <div className="summary-section">
                <div className="summary-box">
                    <h3>Total Scans</h3>
                    <p>{history.length}</p>
                </div>

                <div className="summary-box">
                    <h3>Total Points</h3>
                    <p>{totalPoints}</p>
                </div>

                <div className="summary-box">
                    <h3>Your Level</h3>
                    <p>{userLevel}</p>
                </div>
            </div>

            {/* Activity Section */}
            <div className="activity-section">
                <h2>Scan Activity</h2>
                {Object.keys(scansPerDay).length === 0 ? (
                    <p>No activity yet.</p>
                ) : (
                    Object.entries(scansPerDay).map(([date, count]) => (
                        <div key={date}>
                            <strong>{date}</strong> — {count} scan(s)
                        </div>
                    ))
                )}
            </div>

            {/* History Cards */}
            {history.length === 0 ? (
                <p>No scan history found.</p>
            ) : (
                history.map((scan) => (
                    <div key={scan.id} className="history-card">
                        <h3>{scan.waste_type}</h3>
                        <p>
                            <strong>Confidence:</strong>{" "}
                            {scan.confidence.toFixed(1)}%
                        </p>
                        <p>
                            <strong>Points Earned:</strong>{" "}
                            {scan.points_awarded}
                        </p>
                        <p>
                            <strong>Date:</strong>{" "}
                            {new Date(scan.created_at).toLocaleString()}
                        </p>
                    </div>
                ))
            )}
        </div>
    );
}

export default ScanHistory;