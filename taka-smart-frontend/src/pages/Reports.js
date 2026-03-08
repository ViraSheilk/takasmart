import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API_BASE_URL from "../config";
import "./Reports.css";

import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
} from "chart.js";

import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement
);

function Reports() {
    const [requests, setRequests] = useState([]);
    const [collectors, setCollectors] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch(`${API_BASE_URL}/api/waste/all`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setRequests(data));

        fetch(`${API_BASE_URL}/api/auth/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                const collectorUsers = data.filter(u => u.role === "collector");
                setCollectors(collectorUsers);
            });
    }, []);

    // =============================
    // EXPORT CSV
    // =============================
    const handleExport = () => {
        const token = localStorage.getItem("token");

        fetch(`${API_BASE_URL}/api/auth/admin/export-report`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => response.blob())
            .then(blob => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "taka_report.csv";
                a.click();
            });
    };

    // =============================
    // STATUS DISTRIBUTION
    // =============================
    const pending = requests.filter(r => r.status === "pending").length;
    const assigned = requests.filter(r => r.status === "assigned").length;
    const submitted = requests.filter(r => r.status === "submitted").length;
    const verified = requests.filter(r => r.status === "verified").length;

    const statusData = {
        labels: ["Pending", "Assigned", "Submitted", "Verified"],
        datasets: [
            {
                data: [pending, assigned, submitted, verified],
                backgroundColor: ["#f39c12", "#3498db", "#9b59b6", "#27ae60"],
            },
        ],
    };

    // =============================
    // COLLECTOR PERFORMANCE
    // =============================
    const sortedCollectors = [...collectors].sort(
        (a, b) => b.verified_count - a.verified_count
    );

    const collectorData = {
        labels: sortedCollectors.map(c => c.username),
        datasets: [
            {
                label: "Verified Tasks",
                data: sortedCollectors.map(c => c.verified_count),
                backgroundColor: "#2c3e50",
            },
        ],
    };

    // =============================
    // WASTE HOTSPOTS
    // =============================
    const locationCounts = {};
    requests.forEach(r => {
        locationCounts[r.location] = (locationCounts[r.location] || 0) + 1;
    });

    const hotspotData = {
        labels: Object.keys(locationCounts),
        datasets: [
            {
                label: "Requests per Location",
                data: Object.values(locationCounts),
                backgroundColor: "#8e44ad",
            },
        ],
    };

    // =============================
    // WASTE TYPE ANALYSIS
    // =============================
    const wasteTypeCounts = {};
    requests.forEach(r => {
        wasteTypeCounts[r.waste_type] = (wasteTypeCounts[r.waste_type] || 0) + 1;
    });

    const wasteTypeData = {
        labels: Object.keys(wasteTypeCounts),
        datasets: [
            {
                label: "Waste Type Frequency",
                data: Object.values(wasteTypeCounts),
                backgroundColor: ["#e74c3c", "#16a085", "#2980b9", "#d35400"],
            },
        ],
    };

    return (
        <Layout>
            <div className="reports-container">
                <h2>📊 Advanced System Analytics</h2>

                <button className="export-btn" onClick={handleExport}>
                    📥 Export CSV Report
                </button>

                <div className="charts-grid">

                    <div className="chart-card">
                        <h3>Waste Status Distribution</h3>
                        <Pie data={statusData} />
                    </div>

                    <div className="chart-card">
                        <h3>Collector Performance Ranking</h3>
                        <Bar data={collectorData} />
                    </div>

                    <div className="chart-card">
                        <h3>Waste Hotspots (Area Distribution)</h3>
                        <Bar data={hotspotData} />
                    </div>

                    <div className="chart-card">
                        <h3>Most Reported Waste Types</h3>
                        <Pie data={wasteTypeData} />
                    </div>

                </div>
            </div>
        </Layout>
    );
}

export default Reports;