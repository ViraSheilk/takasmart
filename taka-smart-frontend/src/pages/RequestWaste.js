import Layout from "../components/Layout";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import "./RequestWaste.css";

function RequestWaste() {
    const navigate = useNavigate();
    const [wasteType, setWasteType] = useState("");
    const [location, setLocation] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/waste/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        waste_type: wasteType,
                        location: location,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("✅ Waste request submitted successfully!");
                setWasteType("");
                setLocation("");
            } else {
                setMessage(data.msg || "Something went wrong");
            }

        } catch (error) {
            console.error("Error:", error);
            setMessage("Server error");
        }
    };

    return (
        <Layout>
            <div className="request-container">
                <h2>Request Waste Collection ♻️</h2>

                <form onSubmit={handleSubmit} className="request-form">
                    <input
                        type="text"
                        placeholder="Waste Type (Plastic, Paper...)"
                        value={wasteType}
                        onChange={(e) => setWasteType(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Location (e.g Hostel Block A)"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        required
                    />

                    <button type="submit">Submit Request</button>
                </form>

                {message && <p className="message">{message}</p>}
            </div>
        </Layout>
    );
}

export default RequestWaste;