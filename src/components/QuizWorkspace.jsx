import { useState } from "react";
import QuizQuestionCard from "./QuizQuestionCard.jsx";
import QuizResult from "./QuizResult.jsx";
import { apiRequest } from "../lib/api.js";
import { getToken } from "../lib/authStorage.js";

export default function QuizWorkspace({ quiz, experimentId }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const score = quiz.questions.reduce(
    (total, question) =>
      total + (answers[question.id] === question.answer ? 1 : 0),
    0,
  );
  const percentage = Math.round((score / quiz.questions.length) * 100);
  const passed = percentage >= 70;

  const selectAnswer = (answer) => {
    setAnswers((current) => ({ ...current, [currentQuestion.id]: answer }));
    setError("");
  };

  const submitQuiz = async () => {
    if (answeredCount < quiz.questions.length) {
      setError(
        `Answer all ${quiz.questions.length} questions before submitting.`,
      );
      return;
    }
    setError("");
    if (getToken()) {
      try {
        await apiRequest("/progress", {
          method: "POST",
          body: JSON.stringify({
            experimentId,
            score: percentage,
            completed: true,
          }),
        });
        setSaveMessage("Progress saved to your account.");
      } catch (saveError) {
        setSaveMessage(saveError.message);
      }
    } else {
      setSaveMessage("Log in to save this result to your progress.");
    }
    setSubmitted(true);
  };

  const retryQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setError("");
    setSaveMessage("");
  };

  if (submitted) {
    return (
      <QuizResult
        score={score}
        total={quiz.questions.length}
        percentage={percentage}
        passed={passed}
        onRetry={retryQuiz}
        experimentPath={quiz.experimentPath}
        saveMessage={saveMessage}
      />
    );
  }

  return (
    <section className="quiz-card" aria-labelledby="quiz-question-title">
      <div className="quiz-progress-row">
        <span>
          Question {currentIndex + 1} of {quiz.questions.length}
        </span>
        <span>{answeredCount} answered</span>
      </div>
      <QuizQuestionCard
        question={currentQuestion}
        questionNumber={currentIndex + 1}
        selectedAnswer={answers[currentQuestion.id]}
        onSelect={selectAnswer}
      />
      {error && (
        <p className="quiz-error" role="alert">
          {error}
        </p>
      )}
      <div className="quiz-navigation">
        <button
          className="button button-secondary"
          type="button"
          onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
          disabled={currentIndex === 0}
        >
          Previous
        </button>
        {currentIndex < quiz.questions.length - 1 ? (
          <button
            className="button"
            type="button"
            onClick={() =>
              setCurrentIndex((index) =>
                Math.min(quiz.questions.length - 1, index + 1),
              )
            }
          >
            Next
          </button>
        ) : (
          <button className="button" type="button" onClick={submitQuiz}>
            Submit
          </button>
        )}
      </div>
      <nav className="quiz-question-nav" aria-label="Quiz questions">
        {quiz.questions.map((question, index) => (
          <button
            className={currentIndex === index ? "quiz-number-active" : ""}
            type="button"
            key={question.id}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to question ${index + 1}`}
          >
            {index + 1}
          </button>
        ))}
      </nav>
    </section>
  );
}
