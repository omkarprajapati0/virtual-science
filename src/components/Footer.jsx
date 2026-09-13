import { Link } from "react-router-dom";
import Brand from "./Brand.jsx";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div>
          <Brand />
          <p>A little curiosity. A world of discovery.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/#about">About the project</Link>
          <Link to="/#subjects">Subjects</Link>
          <Link to="/dashboard">Student dashboard</Link>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>Virtual Science Lab · A college engineering project</span>
        <span>Made for curious minds. Desktop first.</span>
      </div>
    </footer>
  );
}
