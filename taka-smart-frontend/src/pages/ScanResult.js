import "./ScanResult.css";
import { useNavigate } from "react-router-dom";

function ScanResult() {
    const navigate = useNavigate();

    // Mock AI result (will be replaced later)
    const result = {
        category: "Plastic",
        confidence: 92,
        disposal: "Dispose in recyclable plastics bin.",
        points: 10
    };

    return (
        <div className="scan-result-container">

            <h2>Scan Result</h2>

            {/* IMAGE PREVIEW */}
            <div className="image-preview">
                <div className="image-placeholder">
                    Scanned Image
                </div>
            </div>

            {/* RESULT DETAILS */}
            <div className="result-card">
                <p><strong>Category:</strong> {result.category}</p>
                <p><strong>Confidence:</strong> {result.confidence}%</p>
                <p><strong>Disposal Method:</strong> {result.disposal}</p>
                <p><strong>Points Earned:</strong> +{result.points}</p>
            </div>

            {/* ACTIONS */}
            <div className="result-actions">
                <button onClick={() => navigate("/scan")}>
                    Scan Again
                </button>

                <button className="secondary" onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>

                <button onClick={() => navigate("/history")}>
                    View History
                </button>
            </div>

        </div>
    );
}

export default ScanResult;
