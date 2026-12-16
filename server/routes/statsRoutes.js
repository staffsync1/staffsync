import express from 'express';
import { getDashboardStats, getReport } from '../controllers/statsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);

// Reports require management roles
router.get('/reports/:type', authorize('admin', 'hr', 'manager'), getReport);

export default router;
