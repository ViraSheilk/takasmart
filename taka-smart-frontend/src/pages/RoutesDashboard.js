import Layout from "../components/Layout";
import "./RoutesDashboard.css";

function RoutesDashboard() {
    return (
        <Layout>
            <div className="routes-container">

                {/* HEADER */}
                <header className="routes-header">
                    <h1>Waste Collection Routes</h1>
                    <p>Assign and monitor waste collection activities</p>
                </header>

                {/* ROUTE CARDS */}
                <section className="routes-list">

                    <div className="route-card">
                        <div className="route-info">
                            <h3>Zone A – City Center</h3>
                            <p>Assigned Collector: <strong>John Mwangi</strong></p>
                            <span className="route-status active">In Progress</span>
                        </div>

                        <button className="route-action">
                            Reassign
                        </button>
                    </div>

                    <div className="route-card">
                        <div className="route-info">
                            <h3>Zone B – Residential</h3>
                            <p>Assigned Collector: <strong>Sarah Wanjiku</strong></p>
                            <span className="route-status pending">Pending</span>
                        </div>

                        <button className="route-action">
                            Assign
                        </button>
                    </div>

                    <div className="route-card">
                        <div className="route-info">
                            <h3>Zone C – Industrial Area</h3>
                            <p>Assigned Collector: <strong>—</strong></p>
                            <span className="route-status unassigned">Unassigned</span>
                        </div>

                        <button className="route-action primary">
                            Assign Collector
                        </button>
                    </div>

                </section>

            </div>
        </Layout>
    );
}

export default RoutesDashboard;
