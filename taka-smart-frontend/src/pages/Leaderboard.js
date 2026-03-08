import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import API_BASE_URL from "../config";
import "./Leaderboard.css";

function Leaderboard() {
    const [users, setUsers] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        fetchLeaderboard(token);
    }, []);

    const fetchLeaderboard = async (token) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/leaderboard`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                }
            });

            if (res.status === 401 || res.status === 422) {
                localStorage.removeItem("token");
                navigate("/");
                return;
            }

            const data = await res.json();
            setUsers(data);

        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Layout>
            <div className="leaderboard-container">
                <h1>🏆 Leaderboard</h1>

                <div className="leaderboard-card">
                    {users.map((user, index) => (
                        <div
                            key={index}
                            className={`leaderboard-row 
                                ${index < 3 ? "top-three" : ""} 
                                ${user.is_current_user ? "current-user" : ""}`}
                        >
                            <div className="rank">
                                {index === 0 && "🥇"}
                                {index === 1 && "🥈"}
                                {index === 2 && "🥉"}
                                {index > 2 && user.rank}
                            </div>

                            <div className="username">{user.username}</div>

                            <div className="points">{user.points} pts</div>

                            <div className="scans">{user.total_scans} scans</div>

                            <div className="badge">{user.badge}</div>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
}

export default Leaderboard;