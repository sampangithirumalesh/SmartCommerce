import { useContext, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";

import "../css/Login.css";

import { AuthContext } from "../context/AuthContext";

function Login() {

    const [username, setUsername] = useState("");

    const [password, setPassword] = useState("");

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const [showPassword,setShowPassword] = useState(false);

    const { login } = useContext(AuthContext);

    const navigate = useNavigate();

    async function handleLogin(e) {

        e.preventDefault();

        if (loading) return;

        setError("");
        setLoading(true);

        try {

            const response = await api.post("token/", {
                username: username,
                password: password
            });

            const data = response.data.data;

            const access = data?.tokens?.access;

            const refresh = data?.tokens?.refresh;

            const isStaff = data?.is_staff === true;

            if (!access || !refresh) {

                throw new Error("Invalid login response");

            }

            login(access, refresh, isStaff);

            if (isStaff) {

                navigate("/admin/dashboard", {
                    replace: true
                });

            } else {

                navigate("/", {
                    replace: true
                });

            }

            setShowPassword(false);

        } catch (error) {

            console.error("Login Error:", error.message);

            setError(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                error.message ||
                "Unable to login. Please try again."
            );

        } finally {

            setLoading(false);

        }
    }

    return (

        <div className="login-page">

            <div className="login-card">

                <h1>Welcome</h1>

                <p>Login to SmartCommerce</p>

                {error && (
                    <p className="login-error">
                        {error}
                    </p>
                )}

                <form onSubmit={handleLogin}>

                    <label htmlFor="username">
                        Username
                    </label>

                    <input
                        id="username"
                        type="text"
                        placeholder="Username"
                        value={username}
                        autoComplete="username"
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                        required
                    />

                    <label htmlFor="password">
                        Password
                    </label>

                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        autoComplete="current-password"
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />

                    <label htmlFor="show">

                        <input 
                        id="show"
                        type="checkbox"
                        checked ={showPassword}
                        onChange={e => setShowPassword(e.target.checked)} />
                        Show password
                    </label>
                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="auth-link">

                    <Link to="/register">
                        Register
                    </Link>

                </p>

            </div>

        </div>
    );
}

export default Login;