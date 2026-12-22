
import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";

import "../css/Login.css";


function Register() {

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        first_name : "",
        last_name : "",
        phone : "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();


    function handleChange(e) {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

    }


    async function handleRegister(e) {

        e.preventDefault();

        setError("");

        if (
            formData.password !==
            formData.confirmPassword
        ) {

            setError("Passwords do not match");

            return;
        }

        setLoading(true);

        try {

            await api.post("/accounts/register/", {

                username: formData.username,

                email: formData.email,

                first_name: formData.first_name,

                last_name:formData.last_name,

                phone_number : formData.phone,

                password: formData.password,

                confirm_password: formData.confirmPassword

            });

            navigate("/login");

        } catch (error) {

            const errors =
                error.response?.data?.errors;

            if (errors) {

                setError(
                    Object.values(errors)
                        .flat()
                        .join(" ")
                );

            } else {

                setError("Registration failed");

            }

        } finally {

            setLoading(false);

        }
    }


    return (

        <div className="login-page">

            <div className="login-card">

                <h1>Create Account</h1>

                <p>Register with SmartCommerce</p>

                {error && (
                    <p className="login-error">
                        {error}
                    </p>
                )}

                <form onSubmit={handleRegister}>

                    <label htmlFor="username">
                        Username
                    </label>

                    <input
                        id="username"
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        autoComplete="username"
                        required
                    />

                    <label htmlFor="first_name"> First Name</label>

                    <input 
                        id="first_name"
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        autoComplete="first_name"
                        required
                    />
                    <label htmlFor="last_name">Last Name</label>

                    <input 
                        id="last_name"
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        autoComplete="last_name"
                        required
                    />

                    <label htmlFor="mobile">Mobile Number</label>

                    <input
                        id="mobile"
                        type="number" 
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        autoComplete="phone"
                        required
                    />



                    <label htmlFor="email">
                        Email
                    </label>

                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="password">
                        Password
                    </label>

                    <input
                        id="password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                    />

                    <label htmlFor="confirmPassword">
                        Confirm Password
                    </label>

                    <input
                        id="confirmPassword"
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Registering..."
                            : "Register"
                        }
                    </button>

                </form>

                <p className="auth-link">
                    Already have an account?

                    <Link to="/login"> Login</Link>
                </p>

            </div>

        </div>
    );
}

export default Register;
