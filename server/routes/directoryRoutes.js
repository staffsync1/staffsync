import express from 'express';
import { getDirectory } from '../controllers/directoryController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDirectory);

export default router;
