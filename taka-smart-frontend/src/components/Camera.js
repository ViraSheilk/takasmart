import Webcam from "react-webcam";
import { useRef, useEffect, useState } from "react";
import "./Camera.css";

function Camera({ onCapture }) {

    const webcamRef = useRef(null);
    const [devices, setDevices] = useState([]);
    const [deviceId, setDeviceId] = useState(null);

    useEffect(() => {

        navigator.mediaDevices.enumerateDevices()
            .then((mediaDevices) => {

                const videoDevices = mediaDevices.filter(
                    device => device.kind === "videoinput"
                );

                setDevices(videoDevices);

                if (videoDevices.length > 0) {
                    setDeviceId(videoDevices[0].deviceId);
                }

            });

    }, []);

    const handleCapture = () => {

        if (!webcamRef.current) return;

        const imageSrc = webcamRef.current.getScreenshot();

        if (imageSrc && onCapture) {
            onCapture(imageSrc);
        }
    };

    return (
        <div className="camera-container">

            <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                videoConstraints={{ deviceId: deviceId }}
                className="camera-preview"
            />

            {/* Camera selector */}
            {devices.length > 1 && (
                <select
                    onChange={(e) => setDeviceId(e.target.value)}
                    className="camera-select"
                >
                    {devices.map((device, index) => (
                        <option key={device.deviceId} value={device.deviceId}>
                            Camera {index + 1}
                        </option>
                    ))}
                </select>
            )}

            <button className="capture-btn" onClick={handleCapture}>
                📸 Capture
            </button>

        </div>
    );
}

export default Camera;