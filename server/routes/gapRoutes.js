import express from 'express';
import {
  analyzeGap,
  getLatestGap,
  getGaps,
} from '../controllers/gapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All skill gap routes are protected

router.post('/analyze', analyzeGap);
router.get('/latest', getLatestGap);
router.get('/history', getGaps);

export default router;
