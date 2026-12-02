
import { Navigate } from "react-router-dom";

function ProtectedRoute({ allowedRoles, children }) {
    const token = localStorage.getItem("storepulse_token");

    let user = null;

    try {
        user = JSON.parse(
            localStorage.getItem("storepulse_user") || "null"
        );
    } catch (error) {
        user = null;
    }

    // Check whether the user is logged in
    if (!token || !user) {
        return <Navigate to="/" replace />;
    }

    // Check whether the user's role is allowed
    if (!allowedRoles.includes(user.role)) {

        if (user.role === "ADMIN") {
            return <Navigate to="/admin" replace />;
        }

        if (user.role === "STORE_OWNER") {
            return <Navigate to="/store-owner" replace />;
        }

        return <Navigate to="/user" replace />;
    }

    return children;
}

export default ProtectedRoute;
