import { Link } from "react-router-dom";

export default function QuizLaunchButton({ experimentId }) {
  return (
    <Link className="button" to={`/quiz/${experimentId}`}>
      Take Quiz
    </Link>
  );
}
