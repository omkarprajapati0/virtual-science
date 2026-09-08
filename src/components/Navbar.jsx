import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { clearToken, getToken } from "../lib/authStorage.js";
import Brand from "./Brand.jsx";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(() => Boolean(getToken()));
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => {
      setAuthenticated(Boolean(getToken()));
      if (!getToken()) setIsAdmin(false);
    };
    window.addEventListener("auth-changed", syncAuth);
    if (getToken())
      apiRequest("/auth/me")
        .then(({ data }) => setIsAdmin(data.user.role === "admin"))
        .catch(() => setIsAdmin(false));
    return () => window.removeEventListener("auth-changed", syncAuth);
  }, []);

  async function logout() {
    try {
      if (getToken()) await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // The client still clears its session if the server is unavailable.
    } finally {
      clearToken();
      navigate("/login", { replace: true });
    }
  }
  return (
    <header className="site-header">
      <div className="container nav-shell">
        <Brand />
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"} <span aria-hidden="true">☰</span>
        </button>
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={open ? "navigation is-open" : "navigation"}
          onClick={() => setOpen(false)}
        >
          <Link to="/#about">About</Link>
          <Link to="/#features">Features</Link>
          <Link to="/#experiments">Experiments</Link>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/virtual-lab">Virtual Lab</NavLink>
          {authenticated && isAdmin && <NavLink to="/admin">Admin</NavLink>}
          {authenticated ? (
            <button
              type="button"
              className="text-button login-link"
              onClick={logout}
            >
              Log out
            </button>
          ) : (
            <>
              <NavLink to="/login" className="login-link">
                Log in
              </NavLink>
              <Link to="/register" className="button button-small">
                Get started <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        </nav>
      </div>
      <span className="sr-only">Current page: {location.pathname}</span>
    </header>
  );
}
