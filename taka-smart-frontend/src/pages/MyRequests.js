import Layout from "../components/Layout";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import "./MyRequests.css";

function MyRequests() {
    const [requests, setRequests] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRequests = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/waste/my-requests`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    navigate("/login");
                    return;
                }

                const data = await response.json();
                setRequests(data);
            } catch (error) {
                console.error("Error fetching requests:", error);
            }
        };

        fetchRequests();
    }, [navigate]);

    const getStatusClass = (status) => {
        if (status === "pending") return "status pending";
        if (status === "assigned") return "status assigned";
        if (status === "completed") return "status completed";
        return "status";
    };

    return (
        <Layout>
            <div className="myrequests-container">
                <h2 className="page-title">My Waste Requests ♻️</h2>

                {requests.length === 0 ? (
                    <div className="empty-state">
                        <p>No waste requests yet.</p>
                        <button
                            onClick={() => navigate("/request-waste")}
                            className="create-btn"
                        >
                            + Create Request
                        </button>
                    </div>
                ) : (
                    <div className="requests-grid">
                        {requests.map((req) => (
                            <div key={req.id} className="request-card">
                                <div className="card-row">
                                    <span className="label">Type</span>
                                    <span>{req.waste_type}</span>
                                </div>

                                <div className="card-row">
                                    <span className="label">Location</span>
                                    <span>{req.location}</span>
                                </div>

                                <div className="card-row">
                                    <span className="label">Status</span>
                                    <span className={getStatusClass(req.status)}>
                                        {req.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}

export default MyRequests;