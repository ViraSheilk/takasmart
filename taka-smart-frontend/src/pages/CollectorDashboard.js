import Layout from "../components/Layout";
import "./CollectorDashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API_BASE_URL from "../config";

function CollectorDashboard() {
    const navigate = useNavigate();

    const [assignments, setAssignments] = useState([]);
    const [points, setPoints] = useState(0);
    const [selectedImages, setSelectedImages] = useState({});

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        fetchProfile(token);
        fetchAssignments(token);


    }, []);

    const fetchAssignments = async (token) => {

        const res = await fetch(`${API_BASE_URL}/api/waste/my-assignments`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (res.status === 403) {
            navigate("/dashboard");
            return;
        }

        const data = await res.json();
        setAssignments(data);
    };

    const fetchProfile = async (token) => {

        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();
        setPoints(data.points || 0);
    };

    const handleImageSelect = (requestId, file) => {

        setSelectedImages(prev => ({
            ...prev,
            [requestId]: file
        }));

    };

    const submitForVerification = async (requestId) => {

        const token = localStorage.getItem("token");

        const file = selectedImages[requestId];

        if (!file) {
            alert("Please upload proof image first.");
            return;
        }

        const formData = new FormData();
        formData.append("evidence", file);

        await fetch(`${API_BASE_URL}/api/waste/submit/${requestId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        fetchAssignments(token);
        fetchProfile(token);

    };

    return (
        <Layout>

            <div className="collector-container">

                <header className="collector-header">

                    <div>
                        <h1>Collector Dashboard</h1>
                        <p>Manage your waste collection assignments</p>
                    </div>

                    <div className="points-card">
                        ⭐ Points Earned
                        <h2>{points}</h2>
                    </div>

                </header>


                <section className="collector-section">

                    {assignments.length === 0 ? (

                        <p className="no-assignments">
                            No collection assignments yet.
                        </p>

                    ) : (

                        assignments.map(req => (

                            <div key={req.id} className="assignment-card">

                                <div className="assignment-info">

                                    <h3>Request #{req.id}</h3>

                                    <p>
                                        <strong>Waste Type:</strong> {req.waste_type}
                                    </p>

                                    <p>
                                        <strong>Location:</strong> {req.location}
                                    </p>

                                    <p className={`status-${req.status}`}>
                                        Status: {req.status}
                                    </p>

                                </div>


                                <div className="assignment-actions">

                                    {req.status === "assigned" && (

                                        <>

                                            <label className="upload-box">

                                                Upload Collection Proof

                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    hidden
                                                    onChange={(e) =>
                                                        handleImageSelect(req.id, e.target.files[0])
                                                    }
                                                />

                                            </label>

                                            {selectedImages[req.id] && (

                                                <img
                                                    src={URL.createObjectURL(selectedImages[req.id])}
                                                    alt="Proof Preview"
                                                    className="proof-preview"
                                                />

                                            )}

                                            <button
                                                className="submit-btn"
                                                onClick={() => submitForVerification(req.id)}
                                            >
                                                Submit for Verification
                                            </button>

                                        </>

                                    )}

                                    {req.status === "submitted" && (

                                        <span className="pending-label">
                                            Awaiting Admin Verification
                                        </span>

                                    )}

                                    {req.status === "verified" && (

                                        <span className="done-label">
                                            Verified ✅ Points Awarded
                                        </span>

                                    )}

                                </div>

                            </div>

                        ))

                    )}

                </section>

            </div>

        </Layout>
    );
}

export default CollectorDashboard;