import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ roles, children }) => {
  const location = useLocation();
  const [authorized, setAuthorized] = useState(() => {
    const role = localStorage.getItem("queueflowRole");
    return Boolean(localStorage.getItem("queueflowToken") && roles.includes(role));
  });
  const role = localStorage.getItem("queueflowRole");

  useEffect(() => {
    const handleUnauthorized = () => setAuthorized(false);
    window.addEventListener("queueflow:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("queueflow:unauthorized", handleUnauthorized);
  }, []);

  if (!authorized) {
    const loginPath = role === "admin"
      ? "/admin-login"
      : role === "staff"
      ? "/staff-login"
      : "/student-login";
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;
