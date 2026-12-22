
import { Link, useNavigate } from "react-router-dom";

import { useState,useContext } from "react";

import { AuthContext } from "../context/AuthContext";


function Navbar() {

    const [search, setSearch] = useState("");

    const [menuOpen, setMenuOpen] = useState(false);

    const {isLoggedIn,logout,isAdmin } = useContext(AuthContext);

    const navigate = useNavigate();

    function handleSearch(e) {

        e.preventDefault();

        // CORRECTION 1: Search navigation

        navigate(
            `/products?search=${encodeURIComponent(search.trim())}`
        );
    }

    function handleLogout(){
        logout();

        navigate("/login");
    }

    return (
        <nav className="navbar">

            <Link to="/" className="logo">
                SmartCommerce
            </Link>

            <form onSubmit={handleSearch}>

                <input
                    type="text"
                    placeholder="Search Product..."
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <button type="submit">
                    Search
                </button>

            </form>

            <button
                className="menu-btn"
                onClick={() => setMenuOpen(prev => !prev)}
            >
                Menu
            </button>

            <div className={`nav-links ${menuOpen ? "active" : ""}`}>

                <Link to="/">Home</Link>

                <Link to="/products">Products</Link>

                <Link to="/cart">Cart</Link>

                <Link to="/orders">Orders</Link>

                <Link to="/profile">Profile</Link>

                {
                    isLoggedIn ?(
                        <button onClick={handleLogout}> Logout</button>
                    ):(
                        <Link to="/login">Login</Link>
                    )
                }
                {
                    isLoggedIn && isAdmin &&(
                        <Link to ="/admin/dashboard">
                            Admin Dashboard
                        </Link>
                    )
                }

            </div>

        </nav>
    );
}

export default Navbar;
