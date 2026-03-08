import "./BottomNav.css";
import { NavLink } from "react-router-dom";

function BottomNav() {
    return (
        <nav className="bottom-nav">
            <NavLink to="/dashboard">
                🏠
                <span>Home</span>
            </NavLink>

            <NavLink to="/scan" className="scan-btn">
                📷
            </NavLink>

            <NavLink to="/rewards">
                🏆
                <span>Rewards</span>
            </NavLink>

            <NavLink to="/profile">
                👤
                <span>Profile</span>
            </NavLink>
        </nav>
    );
}

export default BottomNav;
