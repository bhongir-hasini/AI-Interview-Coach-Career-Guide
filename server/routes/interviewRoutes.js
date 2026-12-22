import express from 'express';
import {
  startInterview,
  getInterviewById,
  submitAnswer,
  getInterviewHistory,
  getInterviewResult,
} from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All interview routes are protected

router.post('/start', startInterview);
router.get('/history', getInterviewHistory);
router.get('/:id', getInterviewById);
router.post('/:id/answer', submitAnswer);
router.get('/:id/result', getInterviewResult);

export default router;
