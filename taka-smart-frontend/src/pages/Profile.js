import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import API_BASE_URL from "../config";
import "./Profile.css";

function Profile() {
    const [user, setUser] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [newUsername, setNewUsername] = useState("");

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [showPasswordSection, setShowPasswordSection] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) {
                navigate("/login");
                return;
            }

            const data = await res.json();
            setUser(data);
            setNewUsername(data.username);

        } catch (err) {
            console.error(err);
        }
    };

    const handleUsernameUpdate = async () => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/update-profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ username: newUsername })
            });

            const data = await res.json();

            if (res.ok) {
                setEditMode(false);
                fetchProfile();
            } else {
                alert(data.msg);
            }

        } catch (err) {
            console.error(err);
        }
    };

    const handlePasswordChange = async () => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword
                })
            });

            const data = await res.json();

            if (res.ok) {
                alert("Password updated successfully");
                setCurrentPassword("");
                setNewPassword("");
                setShowPasswordSection(false);
            } else {
                alert(data.msg);
            }

        } catch (err) {
            console.error(err);
        }
    };

    if (!user) {
        return (
            <Layout>
                <div className="profile-container">
                    <h2>Loading profile...</h2>
                </div>
            </Layout>
        );
    }

    // Progress logic
    const nextGoal =
        user.points < 100
            ? 100
            : user.points < 300
                ? 300
                : null;

    const progressPercent = nextGoal
        ? Math.min((user.points / nextGoal) * 100, 100)
        : 100;

    return (
        <Layout>
            <div className="profile-container">

                {/* PROFILE CARD */}
                <div className="profile-card main-profile">

                    <div className="profile-top">
                        <div className="avatar-circle">
                            {user.username.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-info">
                            {editMode ? (
                                <>
                                    <input
                                        type="text"
                                        value={newUsername}
                                        onChange={(e) => setNewUsername(e.target.value)}
                                    />
                                    <div className="btn-group">
                                        <button onClick={handleUsernameUpdate}>Save</button>
                                        <button onClick={() => setEditMode(false)}>Cancel</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2>{user.username}</h2>
                                    <p>{user.email}</p>
                                    <button
                                        className="link-btn"
                                        onClick={() => setEditMode(true)}
                                    >
                                        Edit Username
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                </div>

                {/* STATS */}
                <div className="profile-card stats-card">
                    <div className="stat-box">
                        <h3>{user.points}</h3>
                        <span>Total Points</span>
                    </div>

                    <div className="stat-box">
                        <h3>{user.total_scans}</h3>
                        <span>Total Scans</span>
                    </div>

                    <div className="stat-box">
                        <h3>{user.badge || "Eco Starter 🌱"}</h3>
                        <span>Badge</span>

                        {nextGoal && (
                            <div className="progress-wrapper">
                                <div
                                    className="progress-bar"
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                                <small>
                                    {user.points} / {nextGoal} to next badge
                                </small>
                            </div>
                        )}
                    </div>
                </div>

                {/* SECURITY */}
                <div className="profile-card security-card">
                    <h3>Security</h3>

                    {!showPasswordSection ? (
                        <button
                            className="link-btn"
                            onClick={() => setShowPasswordSection(true)}
                        >
                            Change Password
                        </button>
                    ) : (
                        <>
                            <input
                                type="password"
                                placeholder="Current Password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                            />

                            <input
                                type="password"
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />

                            <div className="btn-group">
                                <button onClick={handlePasswordChange}>
                                    Update Password
                                </button>
                                <button onClick={() => setShowPasswordSection(false)}>
                                    Cancel
                                </button>
                            </div>
                        </>
                    )}
                </div>

                <button
                    className="logout-btn"
                    onClick={() => {
                        localStorage.removeItem("token");
                        navigate("/login");
                    }}
                >
                    Logout
                </button>

            </div>
        </Layout>
    );
}

export default Profile;