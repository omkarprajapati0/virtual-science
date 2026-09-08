import { Link } from "react-router-dom";
export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Virtual Science Lab home">
      <span className="brand-mark" aria-hidden="true">
        v<span>•</span>
      </span>
      <span>
        Virtual Science<span className="brand-sub">LAB / LEARN BY DOING</span>
      </span>
    </Link>
  );
}
