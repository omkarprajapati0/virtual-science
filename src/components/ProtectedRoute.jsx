import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { clearToken, getToken } from "../lib/authStorage.js";

export default function ProtectedRoute() {
  const location = useLocation();
  const [state, setState] = useState({ loading: true, user: null });

  useEffect(() => {
    if (!getToken()) {
      setState({ loading: false, user: null });
      return;
    }
    apiRequest("/auth/me")
      .then(({ data }) => setState({ loading: false, user: data.user }))
      .catch(() => {
        clearToken();
        setState({ loading: false, user: null });
      });
  }, []);

  if (state.loading)
    return <div className="auth-loading">Checking your session…</div>;
  if (!state.user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet context={state.user} />;
}
