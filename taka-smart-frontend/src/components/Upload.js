import { useState } from "react";

function Upload({ onUpload }) {
    const [file, setFile] = useState(null);

    const handleSubmit = () => {
        if (!file) return;

        // Simulate upload
        setTimeout(() => {
            onUpload({
                file,
                timestamp: new Date().toLocaleString(),
                status: "Submitted"
            });
        }, 1000);
    };

    return (
        <div>
            <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files[0])}
            />

            <button onClick={handleSubmit}>
                Upload Proof
            </button>
        </div>
    );
}

export default Upload;
