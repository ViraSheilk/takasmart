import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    return (
        <nav className="navbar">
            <div className="nav-left" onClick={() => navigate("/dashboard")}>
                🌱 Taka Smart
            </div>

            <div className="nav-center">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/scan">Scan</Link>
                <Link to="/profile">Profile</Link>
                <Link to="/leaderboard">Leaderboard</Link> {/* ✅ Added */}
            </div>

            <div className="nav-right">
                <button onClick={() => navigate("/")}>Logout</button>
            </div>
        </nav>
    );
}

export default Navbar;