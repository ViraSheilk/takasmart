import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import API_BASE_URL from "../config";
import "./Rewards.css";

function Rewards() {
    const [points, setPoints] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (!response.ok) {
                console.error("Failed to fetch profile");
                return;
            }

            const data = await response.json();
            setPoints(data.points || 0);

        } catch (error) {
            console.error("Error fetching profile:", error);
        }
    };

    // 🎖 Badge Logic
    const ecoStarter = points >= 0;
    const ecoHero = points >= 100;
    const planetProtector = points >= 300;

    return (
        <Layout>
            <div className="rewards-container">

                <header className="rewards-header">
                    <h1>Your Rewards</h1>
                    <p>Earn points by scanning waste and recycling responsibly ♻️</p>
                </header>

                {/* POINTS SUMMARY */}
                <section className="points-summary">
                    <h2>🌟 Total Points</h2>
                    <p className="points-value">{points}</p>
                    <small>Keep scanning to earn more</small>
                </section>

                {/* BADGES */}
                <section className="badges-section">
                    <h3>Your Badges</h3>

                    <div className="badges-grid">

                        <div className={`badge-card ${ecoStarter ? "active" : "locked"}`}>
                            🌱
                            <span>Eco Starter</span>
                        </div>

                        <div className={`badge-card ${ecoHero ? "active" : "locked"}`}>
                            🌿
                            <span>Eco Hero</span>
                        </div>

                        <div className={`badge-card ${planetProtector ? "active" : "locked"}`}>
                            🌍
                            <span>Planet Protector</span>
                        </div>

                    </div>
                </section>

                {/* AVAILABLE REWARDS */}
                <section className="available-rewards">
                    <h3>Available Rewards</h3>

                    <div className="reward-card">
                        <div>
                            <strong>🎁 Airtime Voucher</strong>
                            <p>Redeem for 100 points</p>
                        </div>
                        <button disabled={points < 100}>
                            {points >= 100 ? "Redeem" : "Locked"}
                        </button>
                    </div>

                    <div className="reward-card">
                        <div>
                            <strong>🛍 Discount Coupon</strong>
                            <p>Redeem for 200 points</p>
                        </div>
                        <button disabled={points < 200}>
                            {points >= 200 ? "Redeem" : "Locked"}
                        </button>
                    </div>

                </section>

            </div>
        </Layout>
    );
}

export default Rewards;