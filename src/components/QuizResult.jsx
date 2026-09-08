import { Link } from "react-router-dom";

export default function QuizResult({
  score,
  total,
  percentage,
  passed,
  onRetry,
  experimentPath,
  saveMessage,
}) {
  return (
    <section
      className={`quiz-result ${passed ? "quiz-result-pass" : "quiz-result-fail"}`}
      aria-live="polite"
    >
      <span className="experiment-label">Quiz result</span>
      <h2>{passed ? "Passed" : "Keep practicing"}</h2>
      <p>
        You scored {score} out of {total} questions.
      </p>
      <strong className="quiz-percentage">{percentage}%</strong>
      <p>
        {passed
          ? "Nice work. You demonstrated a solid understanding of this experiment."
          : "Review the experiment and try the quiz again."}
      </p>
      <p className="quiz-save-message" role="status">
        {saveMessage}
      </p>
      <div className="quiz-result-actions">
        <button className="button" type="button" onClick={onRetry}>
          Retry
        </button>
        <Link className="button button-secondary" to={experimentPath}>
          Back to experiment
        </Link>
      </div>
    </section>
  );
}
