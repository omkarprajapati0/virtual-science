import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { clearToken, getToken, subscribeAuth } from "../lib/authStorage.js";
import ThemeToggle from "./ThemeToggle.jsx";
import Brand from "./Brand.jsx";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(() => Boolean(getToken()));
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let controller;
    let active = true;
    let version = 0;
    const syncAuth = () => {
      const requestVersion = ++version;
      controller?.abort();
      const token = getToken();
      setAuthenticated(Boolean(token));
      setIsAdmin(false);
      if (!token) return;
      controller = new AbortController();
      apiRequest("/auth/me", { signal: controller.signal })
        .then(({ data }) => {
          if (active && version === requestVersion) setIsAdmin(data?.user?.role === "admin");
        })
        .catch(() => {
          if (active && version === requestVersion) setIsAdmin(false);
        });
    };
    const unsubscribe = subscribeAuth(syncAuth);
    syncAuth();
    return () => { active = false; controller?.abort(); unsubscribe(); };
  }, []);

  function logout() {
    if (getToken()) apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
    clearToken();
    navigate("/login", { replace: true });
  }
  return (
    <header className="site-header">
      <div className="container nav-shell">
        <Brand />
        <ThemeToggle />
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



          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/subjects">Subjects</NavLink>
          <NavLink to="/progress">Progress</NavLink>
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
