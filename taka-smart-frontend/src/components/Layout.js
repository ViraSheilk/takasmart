import "./Layout.css";
import { NavLink, useNavigate } from "react-router-dom";
import BottomNav from "./BottomNav";

function Layout({ children }) {
    const navigate = useNavigate();

    return (
        <div className="app-layout">
            {/* TOP BAR */}
            <header className="topbar">
                <h2 className="logo" onClick={() => navigate("/dashboard")}>
                    Taka Smart
                </h2>

                <nav className="nav-links">
                    <NavLink to="/dashboard">Dashboard</NavLink>
                    <NavLink to="/scan">Scan</NavLink>
                    <NavLink to="/rewards">Rewards</NavLink>
                    <NavLink to="/profile">Profile</NavLink>
                </nav>

            </header>

            {/* PAGE CONTENT */}
            <main className="page-content">
                {children}
            </main>

            {/* MOBILE BOTTOM NAV */}
            <BottomNav />
        </div>
    );
}

export default Layout;
