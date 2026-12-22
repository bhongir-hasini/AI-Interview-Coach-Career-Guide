import express from 'express';
import {
  createJob,
  uploadJob,
  getJobs,
  getJobById,
  deleteJob,
} from '../controllers/jobController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect); // All job routes are protected

router.post('/', createJob);
router.post('/upload', upload.single('jobFile'), uploadJob);
router.get('/', getJobs);
router.get('/:id', getJobById);
router.delete('/:id', deleteJob);

export default router;
