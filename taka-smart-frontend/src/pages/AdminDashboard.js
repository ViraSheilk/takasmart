import Layout from "../components/Layout";
import "./AdminDashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API_BASE_URL from "../config";

function AdminDashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState({
        total_users: 0,
        total_scans: 0,
        total_points: 0,
        collectors: 0
    });

    const [topUsers, setTopUsers] = useState([]);
    const [wasteRequests, setWasteRequests] = useState([]);
    const [collectors, setCollectors] = useState([]);

    const [systemStatus, setSystemStatus] = useState({
        ai: "checking",
        collectors: "checking",
        db: "checking"
    });

    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        fetchStats(token);
        fetchLeaderboard(token);
        fetchWasteRequests(token);
        fetchCollectors(token);

    }, []);

    const fetchStats = async (token) => {

        try {

            const res = await fetch(`${API_BASE_URL}/api/auth/admin/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 403) {
                navigate("/dashboard");
                return;
            }

            if (res.status === 401 || res.status === 422) {
                localStorage.removeItem("token");
                navigate("/");
                return;
            }

            const data = await res.json();

            setStats({
                total_users: data.total_users || 0,
                total_scans: data.total_scans || 0,
                total_points: data.total_points || 0
            });

            setSystemStatus(prev => ({ ...prev, db: "online" }));

        } catch (err) {

            console.error(err);
            setSystemStatus(prev => ({ ...prev, db: "offline" }));

        }
    };

    const fetchLeaderboard = async (token) => {

        try {

            const res = await fetch(`${API_BASE_URL}/api/auth/leaderboard`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();

            if (Array.isArray(data)) {
                setTopUsers(data.slice(0, 5));
            }

        } catch (err) {

            console.error(err);

        }
    };

    const fetchWasteRequests = async (token) => {

        try {

            const res = await fetch(`${API_BASE_URL}/api/waste/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();

            if (Array.isArray(data)) {
                setWasteRequests(data);
            }

        } catch (err) {

            console.error(err);

        }
    };

    const fetchCollectors = async (token) => {

        try {

            const res = await fetch(`${API_BASE_URL}/api/auth/admin/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();

            if (Array.isArray(data)) {

                const collectorUsers = data.filter(
                    (u) => u.role === "collector"
                );

                setCollectors(collectorUsers);

                setSystemStatus(prev => ({ ...prev, collectors: "online" }));

            }

        } catch (err) {

            console.error(err);

            setSystemStatus(prev => ({ ...prev, collectors: "offline" }));

        }
    };

    const assignCollector = async (requestId, collectorId) => {

        const token = localStorage.getItem("token");

        try {

            await fetch(`${API_BASE_URL}/api/waste/assign/${requestId}`, {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },

                body: JSON.stringify({
                    collector_id: collectorId
                })

            });

            fetchWasteRequests(token);

        } catch (err) {

            console.error(err);

        }
    };
    const verifyRequest = async (requestId) => {

        const token = localStorage.getItem("token");

        try {

            await fetch(`${API_BASE_URL}/api/waste/verify/${requestId}`, {

                method: "PUT",

                headers: {
                    Authorization: `Bearer ${token}`
                }

            });

            fetchWasteRequests(token);

        } catch (err) {

            console.error(err);

        }
    };

    return (

        <Layout>

            <div className="admin-container">

                <header className="admin-header">

                    <div>
                        <h1>Admin Control Center</h1>
                        <p>System oversight & sustainability intelligence</p>
                    </div>

                    <button
                        className="admin-profile-btn"
                        onClick={() => navigate("/profile")}
                    >
                        👤 Profile
                    </button>

                </header>


                {/* KPI SECTION */}

                <section className="admin-kpis">

                    <div className="kpi-card users">
                        <span>Total Users</span>
                        <h2>{stats.total_users}</h2>
                        <small>Registered citizens</small>
                    </div>

                    <div className="kpi-card collectors">
                        <span>Collectors</span>
                        <h2>{collectors.length}</h2>
                        <small>Active teams</small>
                    </div>

                    <div className="kpi-card scans">
                        <span>Total Scans</span>
                        <h2>{stats.total_scans}</h2>
                        <small>AI classifications</small>
                    </div>

                    <div className="kpi-card points">
                        <span>Total Points</span>
                        <h2>{stats.total_points}</h2>
                        <small>Community eco-points</small>
                    </div>

                </section>


                {/* TOP USERS */}

                <section className="admin-section">

                    <h3>🏆 Top Performing Users</h3>

                    <div className="leaderboard-table">

                        <div className="table-header">
                            <span>Rank</span>
                            <span>User</span>
                            <span>Points</span>
                        </div>

                        {topUsers.length === 0 ? (
                            <p>No leaderboard data</p>
                        ) : (
                            topUsers.map((user, index) => (

                                <div key={index} className="table-row">

                                    <span>#{index + 1}</span>
                                    <span>{user.username}</span>
                                    <span>{user.points}</span>

                                </div>

                            ))
                        )}

                    </div>

                </section>


                {/* WASTE MANAGEMENT */}

                <section className="admin-section">

                    <h3>📦 Waste Requests</h3>

                    <div className="waste-table">

                        <div className="table-header">
                            <span>ID</span>
                            <span>Type</span>
                            <span>Location</span>
                            <span>Status</span>
                            <span>Assign Collector</span>
                        </div>

                        {wasteRequests.length === 0 ? (
                            <p>No waste requests</p>
                        ) : (

                            wasteRequests.map((req) => (

                                <div key={req.id} className="table-row">

                                    <span>{req.id}</span>
                                    <span>{req.waste_type}</span>
                                    <span>{req.location}</span>
                                    <span>

                                        {req.status}

                                        {req.evidence_image && (

                                            <div style={{ marginTop: "8px" }}>

                                                <a
                                                    href={`${API_BASE_URL}/${req.evidence_image}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >

                                                    <img
                                                        src={`${API_BASE_URL}/${req.evidence_image}`}
                                                        alt="Evidence"
                                                        style={{
                                                            width: "120px",
                                                            borderRadius: "6px",
                                                            display: "block",
                                                            marginTop: "5px",
                                                            cursor: "pointer"
                                                        }}
                                                        onClick={() =>
                                                            window.open('${API_BASE_URL}/${req.evidence_image}', "_blank")
                                                        }
                                                    />

                                                </a>

                                            </div>

                                        )}

                                    </span>
                                    <span>

                                        {req.status === "pending" ? (

                                            <select
                                                defaultValue=""
                                                onChange={(e) =>
                                                    assignCollector(req.id, e.target.value)
                                                }
                                            >

                                                <option value="" disabled>
                                                    Select
                                                </option>

                                                {collectors.map((c) => (

                                                    <option key={c.id} value={c.id}>
                                                        {c.username}
                                                    </option>

                                                ))}

                                            </select>

                                        ) : req.status === "submitted" ? (

                                            <button
                                                onClick={() => verifyRequest(req.id)}
                                                style={{
                                                    background: "#27ae60",
                                                    color: "white",
                                                    border: "none",
                                                    padding: "6px 10px",
                                                    borderRadius: "5px",
                                                    cursor: "pointer"
                                                }}
                                            >
                                                Verify
                                            </button>

                                        ) : (

                                            "Assigned"

                                        )}

                                    </span>

                                </div>

                            ))

                        )}

                    </div>

                </section>


                {/* MANAGEMENT */}

                <section className="admin-section">

                    <h3>Management</h3>

                    <div className="admin-actions">

                        <button onClick={() => navigate("/manage-users")}>
                            👥 Manage Users
                        </button>

                        <button onClick={() => navigate("/manage-collectors")}>
                            🚛 Manage Collectors
                        </button>

                        <button onClick={() => navigate("/reports")}>
                            📊 Reports & Analytics
                        </button>

                    </div>

                </section>


                {/* SYSTEM STATUS */}

                <section className="admin-section">

                    <h3>System Status</h3>

                    <div className="system-status">

                        <div className="status-card">
                            <span>AI Classification</span>
                            <strong className="status-online">
                                {systemStatus.ai === "checking" ? "Online" : systemStatus.ai}
                            </strong>
                        </div>

                        <div className="status-card">
                            <span>Collector Network</span>
                            <strong className="status-online">
                                {systemStatus.collectors}
                            </strong>
                        </div>

                        <div className="status-card">
                            <span>Database</span>
                            <strong className="status-online">
                                {systemStatus.db}
                            </strong>
                        </div>

                    </div>

                </section>

            </div>

        </Layout>

    );
}

export default AdminDashboard;