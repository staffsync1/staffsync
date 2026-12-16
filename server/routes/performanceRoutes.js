import express from 'express';
import {
  getMyReviews,
  listReviews,
  getReview,
  createReview,
  updateReview,
  deleteReview
} from '../controllers/performanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Self view (before other routes)
router.get('/me', getMyReviews);

router.route('/')
  .get(authorize('admin', 'hr', 'manager'), listReviews)
  .post(authorize('admin', 'hr', 'manager'), createReview);

router.route('/:id')
  .get(getReview)
  .put(authorize('admin', 'hr', 'manager'), updateReview)
  .delete(authorize('admin', 'hr'), deleteReview);

export default router;
