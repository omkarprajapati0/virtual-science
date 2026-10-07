export default function QuizQuestionCard({
  question,
  questionNumber,
  selectedAnswer,
  onSelect,
  disabled = false,
}) {
  return (
    <fieldset className="quiz-question-card" disabled={disabled}>
      <legend>
        {questionNumber}. {question.prompt}
      </legend>
      <div className="quiz-options">
        {question.options.map((option, index) => (
          <label
            className={`quiz-option ${selectedAnswer === index ? "quiz-option-selected" : ""}`}
            key={option}
          >
            <input
              type="radio"
              name={question.id}
              checked={selectedAnswer === index}
              onChange={() => onSelect(index)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
