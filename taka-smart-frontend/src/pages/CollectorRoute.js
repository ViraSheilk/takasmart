import { useState } from "react";
import Layout from "../components/Layout";
import "./CollectorRoute.css";

function CollectorRoute() {
    const [proofImage, setProofImage] = useState(null);
    const [completed, setCompleted] = useState(false);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProofImage(URL.createObjectURL(file));
        }
    };

    return (
        <Layout>
            <div className="collector-container">

                {/* HEADER */}
                <header className="collector-header">
                    <h1>Active Collection Route</h1>
                    <p>Zone A – City Center</p>
                </header>

                {/* ROUTE DETAILS */}
                <section className="collector-card">
                    <h3>Route Details</h3>
                    <ul>
                        <li>🗺 Area: City Center</li>
                        <li>🕒 Time: 08:00 – 12:00</li>
                        <li>🚛 Waste Type: Mixed Recycling</li>
                    </ul>
                </section>

                {/* PROOF UPLOAD */}
                <section className="collector-card">
                    <h3>Upload Collection Proof</h3>

                    {!proofImage && (
                        <label className="upload-box">
                            📸 Upload Photo
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                hidden
                            />
                        </label>
                    )}

                    {proofImage && (
                        <img
                            src={proofImage}
                            alt="Collection proof"
                            className="proof-preview"
                        />
                    )}
                </section>

                {/* ACTION */}
                <section className="collector-action">
                    <button
                        className="complete-btn"
                        disabled={!proofImage || completed}
                        onClick={() => setCompleted(true)}
                    >
                        {completed ? "✅ Route Completed" : "Mark Route as Completed"}
                    </button>
                </section>

            </div>
        </Layout>
    );
}

export default CollectorRoute;
