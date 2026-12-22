import { useEffect, useState } from "react";

import api from "../services/api";

import "../css/AdminLayout.css"

function AdminDashboard() {

    const [admin, setAdmin] = useState(null);

    const [stats,setStats] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    useEffect(() => {

        async function checkAdmin() {

            try {

                const response = await api.get(
                    "accounts/admin/check/"
                );

                setAdmin(response.data.data);

                const statsResponse = await api.get("accounts/admin/dashboard/");

                setStats(statsResponse.data.data);

                console.log(statsResponse.data);

            } catch (error) {

                setError(
                    error.response?.data?.detail ||
                    "Unable to verify admin access"
                );

            } finally {

                setLoading(false);

            }
        }

        checkAdmin();

    }, []);

    if (loading) {

        return <h2>Loading Dashboard...</h2>;

    }

    if (error) {

        return <h2>{error}</h2>;

    }
    console.log(admin);

    console.log(stats);

    if (!admin) {

        return <h2>Dashboard Not Found</h2>;

    }

    if(!stats){
        return <h2>statitstic data not found</h2>
    }

    return (

        <div>

            <h1>SmartCommerce Admin Dashboard</h1>

            <h2>Welcome, {admin.username}</h2>

            <p>Admin access verified successfully.</p>

            <div className="dashboard-grid">
                <h3> Total Products</h3>

                <h2>{stats.total_products}</h2>
            </div>

            <div className="dashboard-card">
                <h3>Total customer</h3>

                <p>{stats.total_customers}</p>
            </div>

            <div className="dashboard-card">
                <h3>Delivered Order values</h3>

                <p>Rs.{Number(stats.delivered_value).toFixed(2)}</p>
            </div>

            <div className="dashboard-card">
                <h3>total Orders</h3>

                <p>{stats.total_orders}</p>
            </div>

        </div>
    );
}

export default AdminDashboard;