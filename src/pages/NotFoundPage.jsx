import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <section className="container not-found">
      <p className="eyebrow">404 / A LITTLE OFF COURSE</p>
      <h1>Uncharted territory.</h1>
      <p className="muted">
        This page doesn’t exist. Let’s get you back to discovery.
      </p>
      <Link className="button" to="/">
        Return home ↗
      </Link>
    </section>
  );
}
