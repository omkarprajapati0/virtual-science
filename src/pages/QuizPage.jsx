import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import QuizWorkspace from '../components/QuizWorkspace.jsx';
import { apiRequest } from '../lib/api.js';

export default function QuizPage() {
  const { experimentId } = useParams();
  const user = useOutletContext();
  const [state, setState] = useState({ id: null, quiz: null, error: '' });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setState({ id: experimentId, quiz: null, error: '' });
    apiRequest(`/quizzes/${experimentId}`).then(({ data }) => { if (active) setState({ id: experimentId, quiz: data, error: '' }); }).catch(e => { if (active) setState({ id: experimentId, quiz: null, error: e.message }); });
    return () => { active = false; };
  }, [experimentId, retry]);
  return <section className="section container quiz-page">
    <header className="quiz-header"><div><p className="eyebrow">QUIZ / CHECK YOUR UNDERSTANDING</p><h1>{state.id === experimentId && state.quiz ? state.quiz.title : 'Experiment quiz'}</h1><p className="muted">Answer each question. Your marks and attempts are saved to your account.</p></div></header>
    {state.id === experimentId && state.error ? <div role="alert"><p>{state.error}</p><button className="button" onClick={() => setRetry(n => n + 1)}>Try again</button><Link className="button button-secondary" to="/virtual-lab">Back to lab</Link></div> : state.id === experimentId && state.quiz ? <QuizWorkspace key={`${user.id}:${experimentId}`} quiz={state.quiz} experimentId={experimentId}/> : <p role="status">Loading quiz…</p>}
  </section>;
}
