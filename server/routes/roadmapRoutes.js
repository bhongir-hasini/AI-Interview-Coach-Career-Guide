import express from 'express';
import {
  getLatestRoadmap,
  createRoadmap,
} from '../controllers/roadmapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Protected

router.get('/latest', getLatestRoadmap);
router.post('/generate', createRoadmap);

export default router;
