import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import "./ManageCollectors.css";

function ManageCollectors() {
    const navigate = useNavigate();
    const [collectors, setCollectors] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        fetchCollectors(token);
    }, []);

    const fetchCollectors = async (token) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();
        const collectorUsers = data.filter(u => u.role === "collector");
        setCollectors(collectorUsers);
    };

    const deactivateCollector = async (id) => {
        const token = localStorage.getItem("token");

        await fetch(`${API_BASE_URL}/api/auth/admin/deactivate/${id}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` }
        });

        fetchCollectors(token);
    };

    return (
        <Layout>
            <div className="collector-container">
                <h2>🚛 Collector Performance Dashboard</h2>

                <table className="collector-table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Points</th>
                            <th>Assigned</th>
                            <th>Verified</th>
                            <th>Performance</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {collectors.map(c => {
                            const performance =
                                c.assigned_count > 0
                                    ? Math.round(
                                        (c.verified_count / c.assigned_count) * 100
                                    )
                                    : 0;

                            return (
                                <tr key={c.id}>
                                    <td>{c.username}</td>
                                    <td>{c.points}</td>
                                    <td>{c.assigned_count}</td>
                                    <td>{c.verified_count}</td>
                                    <td>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{ width: `${performance}%` }}
                                            ></div>
                                        </div>
                                        {performance}%
                                    </td>
                                    <td>
                                        <button
                                            className="danger-btn"
                                            onClick={() => deactivateCollector(c.id)}
                                        >
                                            Deactivate
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}

export default ManageCollectors;