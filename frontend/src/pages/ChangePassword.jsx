import { useState } from "react";

import api from "../services/api";

import "../css/ChangePassword.css";

function ChangePassword() {

    const [formData, setFormData] = useState({
        old_password: "",
        new_password: "",
        confirm_password: ""
    });

    const [saving, setSaving] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    function handleChange(e) {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSubmit(e) {

        e.preventDefault();

        if (saving) {
            return;
        }

        if (formData.new_password !==
            formData.confirm_password) {

            alert("Passwords do not match");

            return;
        }

        if (formData.old_password ===
            formData.new_password) {

            alert("Choose a different new password");

            return;
        }

        setSaving(true);

        try {

            const response = await api.post(
                "accounts/change-password/",
                {
                    old_password: formData.old_password,
                    new_password: formData.new_password
                }
            );

            alert(response.data.message);

            setFormData({
                old_password: "",
                new_password: "",
                confirm_password: ""
            });

            setShowPassword(false);

        } catch (error) {

            const data = error.response?.data;

            console.log("Status:", error.response?.status);

            console.log("Django response:", data);

            alert(
                data?.message ||
                (Array.isArray(data?.errors)
                    ? data.errors.join(" ")
                    : null) ||
                data?.detail ||
                "Unable to change password"
            );

        } finally {

            setSaving(false);

        }
    }

    return (

        <div className="password-page">

            <h1>Change Password</h1>

            <form
                className="password-form"
                onSubmit={handleSubmit}
            >

                <label htmlFor="old-password">
                    Current Password
                </label>

                <input
                    type={showPassword ? "text" : "password"}
                    id="old-password"
                    name="old_password"
                    value={formData.old_password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                />

                <label htmlFor="new-password">
                    New Password
                </label>

                <input
                    type={showPassword ? "text" : "password"}
                    id="new-password"
                    name="new_password"
                    value={formData.new_password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                />

                <label htmlFor="confirm-password">
                    Confirm Password
                </label>

                <input
                    type={showPassword ? "text" : "password"}
                    id="confirm-password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                />

                <label className="show-password">

                    <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={e =>
                            setShowPassword(e.target.checked)
                        }
                    />

                    Show Passwords

                </label>

                <button
                    type="submit"
                    disabled={saving}
                >
                    {saving
                        ? "Updating..."
                        : "Update Password"}
                </button>

            </form>

        </div>
    );
}

export default ChangePassword;