import { Link, useParams } from "react-router-dom";
import QuizWorkspace from "../components/QuizWorkspace.jsx";
import { quizQuestions } from "../data/quizQuestions.js";

export default function QuizPage() {
  const { experimentId } = useParams();
  const quiz = quizQuestions[experimentId];

  if (!quiz) {
    return (
      <section className="section container quiz-page">
        <h1>Quiz not found</h1>
        <Link className="button" to="/">
          Return home
        </Link>
      </section>
    );
  }

  return (
    <section className="section container quiz-page">
      <header className="quiz-header">
        <div>
          <p className="eyebrow">PHASE 8 / CHECK YOUR UNDERSTANDING</p>
          <h1>{quiz.title}</h1>
          <p className="muted">
            Answer each question, submit your responses, and review your result.
          </p>
        </div>
        <div className="virtual-lab-badge">Frontend quiz</div>
      </header>
      <QuizWorkspace quiz={quiz} experimentId={experimentId} />
    </section>
  );
}
