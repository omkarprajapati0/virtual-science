import { Link } from "react-router-dom";
export default function AccountLayout({ title, description, children }) {
  return (
    <div className="container account-layout">
      <aside className="account-story">
        <p className="eyebrow">A SPACE FOR CURIOUS MINDS</p>
        <h2>
          Every discovery
          <br />
          starts with
          <br />
          <em>a question.</em>
        </h2>
        <div className="account-symbol" aria-hidden="true">
          ↔
        </div>
        <p>
          Explore the ideas behind motion, light, electricity, and chemical
          reactions.
        </p>
        <Link to="/dashboard" className="text-button">
          Explore the dashboard preview ↗
        </Link>
      </aside>
      <section className="account-panel">
        <span className="badge">Account UI preview</span>
        <h1>{title}</h1>
        <p className="muted">{description}</p>
        {children}
      </section>
    </div>
  );
}
