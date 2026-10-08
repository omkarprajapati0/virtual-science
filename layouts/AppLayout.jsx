import ActivityCompletion from "../src/components/ActivityCompletion.jsx";
import MobileNav from "../src/components/MobileNav.jsx";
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
      "/dashboard": "Dashboard",
      "/virtual-lab": "Virtual Science Laboratory",
      "/virtual-lab/pendulum": "Simple Pendulum Experiment",
      "/virtual-lab/ohms-law": "Ohm's Law Experiment",
      "/virtual-lab/refraction": "Refraction Through Prism",
      "/virtual-lab/titration": "Acid-Base Titration",
      "/admin": "Teacher Dashboard",
      "/quiz/pendulum": "Simple Pendulum Quiz",
      "/quiz/ohms-law": "Ohm's Law Quiz",
      "/quiz/refraction": "Refraction Quiz",
      "/quiz/titration": "Titration Quiz",
    };
    document.title = `${titles[pathname] || (pathname.startsWith("/subjects") ? "Subjects & practicals" : pathname.startsWith("/assessment") ? "Assessment" : pathname === "/progress" ? "Your progress" : "Virtual Lab")} | LabVerse`;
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
        <ActivityCompletion key={pathname} />
      </main>
      <Footer />
      <MobileNav />
    </>
  );
}
