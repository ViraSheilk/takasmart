import "./Login.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

function ForgotPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage("If this email exists, a reset link has been sent.");
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Reset Password</h1>
                <p>Enter your email to receive reset instructions</p>

                <form onSubmit={handleSubmit}>
                    <label>Email</label>
                    <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    {message && <p style={{ color: "green" }}>{message}</p>}

                    <button type="submit">Send Reset Link</button>
                </form>

                <div className="login-links">
                    <span onClick={() => navigate("/")}>
                        Back to Login
                    </span>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;