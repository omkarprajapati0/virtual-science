import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { listQuizzes, getQuiz, submitQuiz } from '../controllers/quizController.js';
const router = Router();
router.use(authenticateToken);
router.get('/', listQuizzes);
router.get('/:id', getQuiz);
router.post('/:id/attempts', submitQuiz);
export default router;
