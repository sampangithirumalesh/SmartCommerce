import { NavLink,Outlet,useNavigate } from "react-router-dom";

import { useContext } from "react";

import { AuthContext } from "../context/AuthContext";

import "../css/AdminLayout.css";

function AdminLayout(){

    const{logout} = useContext(AuthContext);

    const navigate = useNavigate();

    function handleLogout(){

        logout();
        navigate ("/login",{replace:true});
    }
    return(
        <div className="admin-layout">

            <aside className="admin-sidebar">
                <h2>Smart commerce</h2>

                <p>Admin Panel</p>

                <nav className="admin-menu">
                    <NavLink to="/admin/products">Products</NavLink>

                    <NavLink to="/admin/dashboard">Dashboard</NavLink>

                    <NavLink to="/admin/categories">Categories</NavLink>

                    <NavLink to="/admin/orders">Orders</NavLink>

                    <NavLink to="/admin/customers">Customer</NavLink>

                    <NavLink to="/">View Store</NavLink>

                    <button onClick={handleLogout}> LogOut</button>


                </nav>

            </aside>

            <main className="admin-content">

                <Outlet />
            </main>

        </div>
    );
}
export default AdminLayout;