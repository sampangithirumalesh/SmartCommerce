import { useContext } from "react";

import { Navigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";

function AdminProtectedRoute({ children }) {

    const { isLoggedIn, isAdmin } = useContext(AuthContext);

    if (!isLoggedIn) {

        return <Navigate to="/login" replace />;

    }

    if (!isAdmin) {

        return <Navigate to="/" replace />;

    }

    return children;
}

export default AdminProtectedRoute;