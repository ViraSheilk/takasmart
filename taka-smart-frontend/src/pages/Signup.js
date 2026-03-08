import "./Login.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import API_BASE_URL from "../config";


function SignUp() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();
        setMessage("");

        // ✅ Confirm password check
        if (password !== confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        try {
            const response = await fetch("http://192.168.100.49:5000/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage("Account created successfully!");
                setTimeout(() => navigate("/"), 1500);
            } else {
                setMessage(data.message || "Registration failed");
            }

        } catch (err) {
            setMessage("Cannot connect to server.");
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Create Account</h1>
                <p>Join Taka Smart today</p>

                <form onSubmit={handleSignup}>
                    <label>Username</label>
                    <input
                        type="text"
                        required
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        required
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <label>Confirm Password</label>
                    <input
                        type="password"
                        required
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />

                    {message && <p style={{ color: "red" }}>{message}</p>}

                    <button type="submit">Sign Up</button>
                </form>

                <div className="login-links">
                    <span onClick={() => navigate("/")}>
                        Already have an account? Login
                    </span>
                </div>
            </div>
        </div>
    );
}

export default SignUp;