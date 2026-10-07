import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { getToken, subscribeAuth } from "../lib/authStorage.js";

export default function ProtectedRoute({ requireAdmin = false }) {
  const location = useLocation();
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ loading: true, user: null, error: "" });

  useEffect(() => {
    let controller;
    let active = true;
    let version = 0;
    const checkSession = async () => {
      const requestVersion = ++version;
      controller?.abort();
      controller = new AbortController();
      if (!getToken()) {
        setState({ loading: false, user: null, error: "" });
        return;
      }
      setState({ loading: true, user: null, error: "" });
      try {
        const { data } = await apiRequest("/auth/me", { signal: controller.signal });
        if (!data?.user || typeof data.user.name !== "string" || typeof data.user.email !== "string") {
          throw new Error("The server returned an invalid account. Please try again.");
        }
        if (active && requestVersion === version) setState({ loading: false, user: data.user, error: "" });
      } catch (error) {
        if (active && requestVersion === version) {
          setState({ loading: false, user: null, error: getToken() ? error.message : "" });
        }
      }
    };
    const unsubscribe = subscribeAuth(checkSession);
    checkSession();
    return () => { active = false; controller?.abort(); unsubscribe(); };
  }, [revision]);

  if (state.loading) return <div className="auth-loading" role="status">Checking your session…</div>;
  if (state.error) return (
    <section className="container learning-page">
      <h1>Could not check your session</h1>
      <p className="learning-error" role="alert">{state.error}</p>
      <button className="button" onClick={() => setRevision(value => value + 1)}>Try again</button>
    </section>
  );
  if (!state.user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
  if (requireAdmin && state.user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <Outlet context={state.user} />;
}
