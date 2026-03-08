import React, { useEffect, useState } from "react";
import "./ManageUsers.css";

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    // ===============================
    // FETCH ALL USERS
    // ===============================
    const fetchUsers = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/auth/admin/users", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (res.status === 403) {
                alert("Admins only");
                return;
            }

            const data = await res.json();
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // ===============================
    // UPDATE ROLE
    // ===============================
    const updateRole = async (userId, newRole) => {
        try {
            const res = await fetch(
                `http://localhost:5000/api/auth/admin/users/${userId}/role`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ role: newRole })
                }
            );

            const data = await res.json();
            alert(data.msg);
            fetchUsers();
        } catch (error) {
            console.error("Error updating role:", error);
        }
    };

    // ===============================
    // DELETE USER
    // ===============================
    const deleteUser = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this user?"))
            return;

        try {
            const res = await fetch(
                `http://localhost:5000/api/auth/admin/users/${userId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await res.json();
            alert(data.msg);
            fetchUsers();
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    };

    return (
        <div className="manage-users-container">
            <h2>👥 Manage Users</h2>

            {loading ? (
                <p>Loading users...</p>
            ) : (
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Points</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.username}</td>
                                <td>{user.email}</td>
                                <td>
                                    <select
                                        value={user.role}
                                        onChange={(e) =>
                                            updateRole(user.id, e.target.value)
                                        }
                                    >
                                        <option value="user">User</option>
                                        <option value="collector">Collector</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </td>
                                <td>{user.points}</td>
                                <td>
                                    <button
                                        className="delete-btn"
                                        onClick={() => deleteUser(user.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default ManageUsers;