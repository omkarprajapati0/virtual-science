import { Link } from "react-router-dom";
export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="LabVerse home">
      <span className="brand-mark" aria-hidden="true">
        L<span>•</span>
      </span>
      <span>
        LabVerse<span className="brand-sub">LAB / LEARN BY DOING</span>
      </span>
    </Link>
  );
}
