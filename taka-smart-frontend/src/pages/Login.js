import "./Login.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import API_BASE_URL from "../config";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch("http://192.168.100.49:5000/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("token", data.access_token);
                navigate("/dashboard");
            } else {
                setError(data.message || "Invalid email or password");
            }

        } catch (err) {
            setError("Cannot connect to server. Is backend running?");
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Taka Smart</h1>
                <p>Smart Waste Classification System</p>

                <form onSubmit={handleLogin}>
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p style={{ color: "red" }}>{error}</p>}

                    <button type="submit">Sign In</button>
                </form>

                <div className="login-links">
                    <span onClick={() => navigate("/forgot-password")}>
                        Forgot password?
                    </span>

                    <span>
                        New user?{" "}
                        <strong
                            onClick={() => navigate("/signup")}
                            style={{ cursor: "pointer", color: "#2e7d32" }}
                        >
                            Create account
                        </strong>
                    </span>
                </div>
            </div>
        </div>
    );
}

export default Login;