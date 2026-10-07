import { submissionId } from './submissionId.js';

export function newAssessmentDraft() {
  return { requestId: submissionId(), answers: {}, index: 0, pending: false };
}
export function readAssessmentDraft(storage, key, questions) {
  try {
    const draft = JSON.parse(storage.getItem(key));
    if (!draft || !/^[a-zA-Z0-9-]{12,80}$/.test(draft.requestId) || !draft.answers || Array.isArray(draft.answers)) return newAssessmentDraft();
    const answers = Object.fromEntries(questions.filter(q => Number.isInteger(draft.answers[q.id]) && draft.answers[q.id] >= 0 && draft.answers[q.id] < q.options.length).map(q => [q.id, draft.answers[q.id]]));
    const pending = draft.pending === true && Object.keys(answers).length === questions.length;
    return { requestId: draft.requestId, answers, pending, index: Math.max(0, Math.min(questions.length - 1, Number.isInteger(draft.index) ? draft.index : 0)) };
  } catch { return newAssessmentDraft(); }
}
export function writeAssessmentDraft(storage, key, draft) {
  try { storage.setItem(key, JSON.stringify(draft)); } catch { /* Storage can be disabled; the current attempt still works. */ }
}
export function removeAssessmentDraft(storage, key) {
  try { storage.removeItem(key); } catch { /* The server remains the source of saved results. */ }
}
