import Layout from "../components/Layout";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API_BASE_URL from "../config";

function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [scans, setScans] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                // ✅ Fetch profile (includes points)
                const profileResponse = await fetch(
                    `http://192.168.100.49:5000/api/auth/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!profileResponse.ok) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }

                const profileData = await profileResponse.json();
                setUser(profileData);

                // ✅ Fetch scan history
                const historyResponse = await fetch(
                    `${API_BASE_URL}/api/scan/history`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (historyResponse.ok) {
                    const historyData = await historyResponse.json();
                    setScans(historyData.length);
                }

            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            }
        };

        fetchData();
    }, [navigate]);

    if (!user) {
        return (
            <Layout>
                <div className="dashboard-container">
                    <h2>Loading...</h2>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="dashboard-container">

                {/* HEADER */}
                <header className="dashboard-header">
                    <div className="header-text">
                        <h1>Welcome, {user.username} 👋</h1>
                        <p className="subtitle">
                            AI-powered waste classification for smarter recycling
                        </p>
                    </div>

                    <button
                        className="profile-btn"
                        onClick={() => navigate("/profile")}
                    >
                        👤 Profile
                    </button>
                </header>

                {/* STATS */}
                <section className="dashboard-stats">
                    <div className="stat-card clickable">
                        <h3>Scans</h3>
                        <p>{scans}</p>
                        <small>View history</small>
                    </div>

                    <div className="stat-card clickable">
                        <h3>Points</h3>
                        <p>{user.points || 0}</p>
                        <small>Rewards earned</small>
                    </div>

                    <div className="stat-card clickable">
                        <h3>Badge</h3>
                        <p>Eco Starter 🌱</p>
                        <small>Achievements</small>
                    </div>
                </section>

                {/* PROGRESS */}
                <section className="dashboard-progress">
                    <h3>Weekly Progress</h3>

                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${Math.min(user.points, 100)}%` }}
                        ></div>
                    </div>

                    <p className="progress-text">
                        You’ve earned <strong>{user.points}</strong> eco points 🌍
                    </p>
                </section>

                {/* ACTIONS */}
                <section className="dashboard-actions">
                    <button
                        className="primary-action"
                        onClick={() => navigate("/scan")}
                    >
                        <span className="action-icon">📷</span>
                        <span className="action-text">
                            Scan Waste
                            <small>Identify & earn points</small>
                        </span>
                    </button>

                    <button
                        className="primary-action"
                        onClick={() => navigate("/request-waste")}
                    >
                        ♻️ Request Waste Pickup
                    </button>

                    <button
                        className="secondary-action"
                        onClick={() => navigate("/my-requests")}
                    >
                        📄 My Requests
                    </button>


                    <button className="secondary-action">
                        📍 Find Collection Points
                    </button>
                </section>

            </div>
        </Layout>
    );
}

export default Dashboard;