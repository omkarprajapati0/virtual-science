import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import QuizQuestionCard from './QuizQuestionCard.jsx';
import QuizResult from './QuizResult.jsx';
import { apiRequest } from '../lib/api.js';
import { readAssessmentDraft, writeAssessmentDraft, removeAssessmentDraft, newAssessmentDraft } from '../lib/assessmentDraft.js';

export default function QuizWorkspace({ quiz, experimentId }) {
  const user = useOutletContext();
  const key = `science-quiz:${user.id}:${experimentId}`;
  const [draft, setDraft] = useState(() => readAssessmentDraft(window.sessionStorage, key, quiz.questions));
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { if (!result) writeAssessmentDraft(window.sessionStorage, key, draft); }, [key, draft, result]);
  const { answers, index, pending } = draft;
  const question = quiz.questions[index];
  const answered = Object.keys(answers).length;

  async function submit() {
    if (lock.current) return;
    if (answered !== quiz.questions.length) { setError('Answer every question before submitting.'); return; }
    lock.current = true;
    setBusy(true); setError(''); setExpired(false);
    const snapshot = { ...draft, pending: true };
    setDraft(snapshot);
    writeAssessmentDraft(window.sessionStorage, key, snapshot);
    try {
      const { data } = await apiRequest(`/quizzes/${experimentId}/attempts`, { method: 'POST', body: JSON.stringify({ answers: snapshot.answers, requestId: snapshot.requestId }) });
      removeAssessmentDraft(window.sessionStorage, key);
      if (mounted.current) setResult(data);
    } catch (e) {
      if (mounted.current) {
        setExpired(e.status === 401);
        setError(e.status === 401 ? 'Your session expired. Log in again; your answers will be restored.' : `${e.message} Your answers are kept. Retry to confirm this same submission without counting it twice.`);
      }
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  if (result) return <>
    <QuizResult score={result.attempt.marks} total={result.attempt.total} percentage={result.attempt.percentage} passed={result.attempt.percentage >= 70} experimentPath={quiz.experimentPath} saveMessage="Result saved to your account." onRetry={() => { setResult(null); setDraft(newAssessmentDraft()); setError(''); }}/>
    <section className="learning-card"><h2>Answer review</h2>{result.review.map(q => <div className={`answer-review ${q.selected === q.answer ? 'correct' : 'incorrect'}`} key={q.id}><strong>{q.prompt}</strong><p>Your answer: {q.options[q.selected]}</p><p>Correct answer: {q.options[q.answer]}</p></div>)}</section>
  </>;
  return <section className="quiz-card" aria-label="Science quiz">
    <div className="quiz-progress-row"><span>Question {index + 1} of {quiz.questions.length}</span><span>{answered} answered</span></div>
    <QuizQuestionCard question={question} questionNumber={index + 1} selectedAnswer={answers[question.id]} disabled={busy || pending} onSelect={answer => { setDraft(d => ({ ...d, answers: { ...d.answers, [question.id]: answer } })); setError(''); }}/>
    {pending && !result && <p className="small muted">Submission started. Answers are locked while this result is confirmed.</p>}
    {error && <p className="quiz-error" role="alert">{error}</p>}
    {expired && <Link className="button" to="/login" state={{ from: `/quiz/${experimentId}` }}>Log in and resume</Link>}
    <div className="quiz-navigation">
      <button className="button button-secondary" disabled={index === 0 || busy} onClick={() => setDraft(d => ({ ...d, index: d.index - 1 }))}>Previous</button>
      {index < quiz.questions.length - 1 && !pending ? <button className="button" disabled={busy} onClick={() => setDraft(d => ({ ...d, index: d.index + 1 }))}>Next</button> : <button className="button" disabled={busy} onClick={submit}>{busy ? 'Saving result…' : pending ? 'Retry submission' : 'Submit quiz'}</button>}
    </div>
    <nav className="quiz-question-nav" aria-label="Quiz questions">{quiz.questions.map((q, i) => <button type="button" disabled={busy} className={index === i ? 'quiz-number-active' : ''} key={q.id} aria-current={index === i ? 'step' : undefined} aria-label={`Go to question ${i + 1}`} onClick={() => setDraft(d => ({ ...d, index: i }))}>{i + 1}</button>)}</nav>
  </section>;
}
