import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../src/components/Navbar.jsx";
import Footer from "../src/components/Footer.jsx";
export default function AppLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const titles = {
      "/": "Learn by doing",
      "/login": "Log in",
      "/register": "Create an account",
      "/dashboard": "Dashboard preview",
      "/virtual-lab": "Virtual Science Laboratory",
      "/virtual-lab/pendulum": "Simple Pendulum Experiment",
    };
    document.title = `${titles[pathname] || "Page not found"} | Virtual Science Lab`;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
