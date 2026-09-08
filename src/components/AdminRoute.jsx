import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { clearToken, getToken } from "../lib/authStorage.js";

export default function AdminRoute() {
  const location = useLocation();
  const [state, setState] = useState({ loading: true, allowed: false });

  useEffect(() => {
    if (!getToken()) {
      setState({ loading: false, allowed: false });
      return;
    }
    apiRequest("/auth/me")
      .then(({ data }) =>
        setState({ loading: false, allowed: data.user.role === "admin" }),
      )
      .catch(() => {
        clearToken();
        setState({ loading: false, allowed: false });
      });
  }, []);

  if (state.loading)
    return <div className="auth-loading">Checking admin access…</div>;
  if (!state.allowed)
    return (
      <Navigate to="/dashboard" replace state={{ from: location.pathname }} />
    );
  return <Outlet />;
}
