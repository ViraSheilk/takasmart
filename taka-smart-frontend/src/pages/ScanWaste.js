import React, { useRef, useState } from "react";
import Webcam from "react-webcam";
import axios from "axios";

function ScanWaste() {
    const webcamRef = useRef(null);

    const [image, setImage] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    // Capture from camera
    const capture = () => {
        const imageSrc = webcamRef.current.getScreenshot();
        setImage(imageSrc);
    };

    // Upload from storage
    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result);
        };
        if (file) {
            reader.readAsDataURL(file);
        }
    };

    // Send image to backend
    const analyzeImage = async () => {
        if (!image) return alert("Please capture or upload an image.");

        setLoading(true);

        const formData = new FormData();
        const blob = await fetch(image).then(res => res.blob());
        formData.append("image", blob, "waste.jpg");

        try {
            const response = await axios.post(
                "http://192.168.100.49:5000/api/scan/analyze",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setResult(response.data);
        } catch (error) {
            console.error(error);
            alert("Error analyzing image.");
        }

        setLoading(false);
    };

    return (
        <div style={{ textAlign: "center" }}>
            <h2>Scan Waste</h2>

            {/* Camera Preview */}
            <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                width={300}
            />

            <br /><br />

            <button onClick={capture}>📸 Capture</button>

            <br /><br />

            <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileUpload}
            />

            <br /><br />

            {image && (
                <>
                    <img src={image} alt="Preview" width="200" />
                    <br /><br />
                    <button onClick={analyzeImage} disabled={loading}>
                        {loading ? "Analyzing..." : "Analyze"}
                    </button>
                </>
            )}

            <br /><br />

            {result && (
                <div>
                    <h3>Result</h3>
                    <p><strong>Type:</strong> {result.waste_type}</p>
                    <p><strong>Confidence:</strong> {result.confidence}%</p>
                    <p><strong>Points Awarded:</strong> +{result.points_awarded}</p>
                    <p><strong>Total Points:</strong> {result.total_points}</p>
                    <p><strong>Disposal:</strong> {result.disposal_instruction}</p>
                </div>
            )}
        </div>
    );
}

export default ScanWaste;