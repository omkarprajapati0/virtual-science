import { Attempt, TopicCompletion, ReportContact } from '../models/Learning.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Progress from '../models/Progress.js';
import { hubActivities, labSubjects } from '../../src/data/subjectLibrary.js';
import { summarizeLearning } from './learningSummary.js';

export async function studentLearning(userId) {
  const [digital, topics, contacts, quizzes, legacy] = await Promise.all([
    Attempt.find({ user: userId }).select('-answers').lean(),
    TopicCompletion.find({ user: userId }).lean(),
    ReportContact.find({ user: userId }).select('name email').lean(),
    QuizAttempt.find({ user: userId }).select('-answers').populate('experiment', 'id title subject').lean(),
    Progress.find({ user: userId, status: 'completed' }).populate('experiment', 'id').lean(),
  ]);
  const attempts = [...digital, ...quizzes.flatMap(a => {
    const activity = hubActivities.find(p => p.id === a.experiment?.id);
    const subject = labSubjects.find(s => s.title === activity?.subject);
    return subject ? [{ ...a, courseId: subject.id, topicId: activity.id, topicTitle: activity.title, kind: 'quiz' }] : [];
  })].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const completed = [...new Set([...topics.map(t => t.topicId), ...legacy.map(p => p.experiment?.id).filter(Boolean)])];
  return { ...summarizeLearning(attempts, completed), attempts, completed, contacts };
}
