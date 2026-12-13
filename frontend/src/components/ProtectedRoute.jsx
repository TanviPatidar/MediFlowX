import { Navigate } from "react-router-dom";

function ProtectedRoute({ role, children }) {
    const token = sessionStorage.getItem("token");

    let user;

    try {
        user = JSON.parse(sessionStorage.getItem("user"));
    } catch {
        user = null;
    }

    if (!token || !user || user.role !== role) {
        return <Navigate to={`/login?role=${role}`} replace />;
    }

    return children;
}

export default ProtectedRoute;