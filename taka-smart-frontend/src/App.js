import { Routes, Route, Navigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ScanWaste from "./pages/ScanWaste";
import ScanResult from "./pages/ScanResult";
import Profile from "./pages/Profile";
import Rewards from "./pages/Rewards";
import AdminDashboard from "./pages/AdminDashboard";
import CollectorDashboard from "./pages/CollectorDashboard";
import RoutesDashboard from "./pages/RoutesDashboard";
import CollectorRoute from "./pages/CollectorRoute";
import ForgotPassword from "./pages/ForgotPassword";
import Leaderboard from "./pages/Leaderboard";
import ScanHistory from "./pages/ScanHistory";
import ManageUsers from "./pages/ManageUsers";
import RequestWaste from "./pages/RequestWaste";
import MyRequests from "./pages/MyRequests";
import ManageCollectors from "./pages/ManageCollectors";
import Reports from "./pages/Reports";



function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/scan" element={<ScanWaste />} />
            <Route path="/result" element={<ScanResult />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/collector" element={<CollectorDashboard />} />
            <Route path="/admin/routes" element={<RoutesDashboard />} />
            <Route path="/collector/route" element={<CollectorRoute />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/history" element={<ScanHistory />} />
            <Route path="/manage-users" element={<ManageUsers />} />
            <Route path="/request-waste" element={<RequestWaste />} />
            <Route path="/my-requests" element={<MyRequests />} />
            <Route path="/manage-collectors" element={<ManageCollectors />} />
            <Route path="/reports" element={<Reports />} />



        </Routes>
    );
}

export default App;


