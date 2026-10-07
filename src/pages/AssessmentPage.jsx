import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { findCourse, findPractical } from '../../shared/courses.js';
import { ProgressRing } from '../components/LearningCharts.jsx';
import { readAssessmentDraft, writeAssessmentDraft, removeAssessmentDraft, newAssessmentDraft } from '../lib/assessmentDraft.js';

export default function AssessmentPage() {
  const params = useParams();
  const user = useOutletContext();
  // Route changes remount the attempt, so late requests cannot replace another quiz.
  return <Assessment key={`${user.id}:${params.courseId}:${params.kind}:${params.topicId || ''}`} {...params} user={user}/>;
}

function Assessment({ courseId, kind, topicId, user }) {
  const course = findCourse(courseId);
  const topic = findPractical(topicId);
  const route = `/assessment/${courseId}/${kind}${topicId ? `/${topicId}` : ''}`;
  const key = `assessment:${user.id}:${courseId}:${kind}:${topicId || ''}`;
  const [questions, setQuestions] = useState(null);
  const [draft, setDraft] = useState(newAssessmentDraft);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const [reload, setReload] = useState(0);
  const mounted = useRef(true);
  const lock = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let active = true;
    setError('');
    apiRequest(`/learning/assessment?${new URLSearchParams({ courseId, kind, ...(topicId ? { topicId } : {}) })}`)
      .then(({ data }) => {
        if (!active) return;
        setDraft(readAssessmentDraft(window.sessionStorage, key, data.questions));
        setQuestions(data.questions);
      }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; mounted.current = false; };
  }, [courseId, kind, topicId, key, reload]);
  useEffect(() => { if (questions && !result) writeAssessmentDraft(window.sessionStorage, key, draft); }, [questions, result, key, draft]);

  async function submit() {
    if (lock.current) return;
    if (Object.keys(draft.answers).length !== questions.length) { setError('Answer every question before submitting.'); return; }
    lock.current = true; setBusy(true); setError(''); setExpired(false);
    const snapshot = { ...draft, pending: true };
    setDraft(snapshot);
    writeAssessmentDraft(window.sessionStorage, key, snapshot);
    try {
      const { data } = await apiRequest('/learning/attempts', { method: 'POST', body: JSON.stringify({ courseId, kind, topicId, answers: snapshot.answers, requestId: snapshot.requestId }) });
      removeAssessmentDraft(window.sessionStorage, key);
      if (mounted.current) setResult(data);
    } catch (e) {
      if (mounted.current) {
        setExpired(e.status === 401);
        setError(e.status === 401 ? 'Your session expired. Log in again to resume with your answers.' : `${e.message} Your answers are kept. Retry to confirm this same submission without counting it twice.`);
      }
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const q = questions?.[draft.index];
  return <div className="container learning-page assessment-page">
    <Link className="back-link" to={`/subjects/${courseId}`}>← {course?.short || 'Subjects'}</Link>
    <header className="learning-heading"><p className="eyebrow">{kind === 'test' ? 'SUBJECT TEST' : 'TOPIC QUIZ'}</p><h1>{topic?.title || course?.title || 'Assessment'}</h1><p className="muted">One mark per question · No negative marking · All questions required</p></header>
    {error && <p role="alert" className="learning-error">{error}</p>}
    {expired && <Link className="button" to="/login" state={{ from: route }}>Log in and resume</Link>}
    {result ? <>
      <section className="learning-card result-card"><span className="badge">✓ Saved to your account</span><h2>{result.attempt.percentage >= 75 ? 'Nicely done. Keep it going!' : 'Every attempt is a step forward.'}</h2><ProgressRing value={result.attempt.percentage} label={`${result.attempt.marks} / ${result.attempt.total} marks`}/><p>Review every answer below, then revisit topics you found difficult.</p><div className="action-row"><Link to="/progress" className="button">View progress & report →</Link><button className="button button-secondary" onClick={() => { setResult(null); setDraft(newAssessmentDraft()); setError(''); }}>Try again</button></div></section>
      <section className="learning-card"><h2>Answer review</h2>{result.review.map((r, i) => <div className={`answer-review ${r.selected === r.answer ? 'correct' : 'incorrect'}`} key={r.id}><strong>{i + 1}. {r.prompt}</strong><p>Your answer: {r.options[r.selected]}</p><p>Correct answer: {r.options[r.answer]}</p><Link to={`/subjects/${courseId}/${r.topicId}`}>Review this topic →</Link></div>)}</section>
    </> : q ? <section className="learning-card assessment-card">
      <div className="section-line"><span>Question {draft.index + 1} of {questions.length}</span><span>{Object.keys(draft.answers).length} answered</span></div>
      <progress max={questions.length} value={Object.keys(draft.answers).length}/>
      <fieldset disabled={busy || draft.pending}><legend>{q.prompt}</legend>{q.options.map((o, i) => <label className={`answer-option ${draft.answers[q.id] === i ? 'selected' : ''}`} key={i}><input type="radio" name={q.id} checked={draft.answers[q.id] === i} onChange={() => { setDraft(d => ({ ...d, answers: { ...d.answers, [q.id]: i } })); setError(''); }}/><span className="option-letter">{'ABCD'[i]}</span><span>{o}</span></label>)}</fieldset>
      {draft.pending && <p className="small muted">Submission started. Answers are locked while this result is confirmed.</p>}
      <div className="action-row"><button className="button button-secondary" disabled={draft.index === 0 || busy} onClick={() => setDraft(d => ({ ...d, index: d.index - 1 }))}>Previous</button>{draft.index < questions.length - 1 && !draft.pending ? <button className="button" disabled={busy} onClick={() => setDraft(d => ({ ...d, index: d.index + 1 }))}>Next question →</button> : <button className="button" disabled={busy} onClick={submit}>{busy ? 'Saving result…' : draft.pending ? 'Retry submission' : 'Submit assessment'}</button>}</div>
      <nav className="question-dots" aria-label="Question navigation">{questions.map((item, i) => <button disabled={busy} key={item.id} aria-current={i === draft.index ? 'step' : undefined} aria-label={`Question ${i + 1}${draft.answers[item.id] !== undefined ? ', answered' : ''}`} className={draft.answers[item.id] !== undefined ? 'answered' : ''} onClick={() => setDraft(d => ({ ...d, index: i }))}>{i + 1}</button>)}</nav>
      <p className="small muted">Answers are kept in this browser session until you submit, so you can leave and resume.</p>
    </section> : error ? <button className="button button-secondary" onClick={() => setReload(n => n + 1)}>Reload assessment</button> : <p role="status">Loading assessment…</p>}
  </div>;
}
