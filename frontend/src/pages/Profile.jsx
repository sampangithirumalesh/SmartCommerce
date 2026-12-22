import { useEffect, useState } from "react";

import api from "../services/api";

import { Link, useNavigate } from "react-router-dom";

import "../css/Profile.css";

function Profile() {

    const [profile, setProfile] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [editing, setEditing] = useState(false);

    const [saving, setSaving] = useState(false);

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone_number: ""
    });

    // GET PROFILE

    useEffect(() => {

        async function fetchProfile() {

            try {

                const response = await api.get(
                    "accounts/profile/"
                );

                setProfile(response.data.data);

            } catch (error) {

                setError(
                    error.response?.data?.detail ||
                    "Unable to load profile"
                );

            } finally {

                setLoading(false);

            }
        }

        fetchProfile();

    }, []);

    // EDIT PROFILE

    function handleEdit() {

        setFormData({
            first_name: profile.first_name ?? "",
            last_name: profile.last_name ?? "",
            email: profile.email ?? "",
            phone_number: profile.phone_number ?? ""
        });

        setEditing(true);
    }

    // HANDLE INPUT CHANGES

    function handleChange(e) {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    // UPDATE PROFILE

    async function handleUpdate(e) {

        e.preventDefault();

        if (saving) {
            return;
        }

        setSaving(true);

        try {

            const response = await api.patch(
                "accounts/profile/",
                formData
            );

            setProfile(response.data.data);

            setEditing(false);

            alert(response.data.message);

        } catch (error) {

            const errors = error.response?.data?.errors;

            if (errors) {

                alert(
                    Object.values(errors).flat().join(" ")
                );

            } else {

                alert(
                    error.response?.data?.message ||
                    error.response?.data?.detail ||
                    "Unable to update profile"
                );

            }

        } finally {

            setSaving(false);

        }
    }

    // LOADING AND ERROR HANDLING

    if (loading) {
        return <h2>Loading Profile...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    if (!profile) {
        return <h2>Profile Not Found</h2>;
    }

    return (

        <div className="profile-page">

            <h1>My Profile</h1>

            {/* VIEW PROFILE */}

            <div className="profile-card">

                <h2>
                    {profile.first_name} {profile.last_name}
                </h2>

                <p>Username: {profile.username}</p>

                <p>Email: {profile.email}</p>

                <p>Phone: {profile.phone_number}</p>

            </div>
            <Link to="/change-password" >
            <button>
                Change Password
            </button>
            </Link>
            
            {!editing && (

                <button
                    className="edit-profile-btn"
                    onClick={handleEdit}
                >
                    Edit Profile
                </button>

            )}

            {editing && (

                <form
                    className="profile-form"
                    onSubmit={handleUpdate}
                >

                    <h2>Edit Profile</h2>

                    <label htmlFor="first_name">
                        First Name
                    </label>

                    <input
                        type="text"
                        id="first_name"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="last_name">
                        Last Name
                    </label>

                    <input
                        type="text"
                        id="last_name"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="email">
                        Email
                    </label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="phone_number">
                        Phone Number
                    </label>

                    <input
                        type="tel"
                        id="phone_number"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        required
                    />

                    <div className="profile-buttons">

                        <button
                            type="submit"
                            className="save-profile-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                        <button
                            type="button"
                            className="cancel-profile-btn"
                            onClick={() => setEditing(false)}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            )}

            

        </div>
    );
}

export default Profile;