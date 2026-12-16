import express from 'express';
import {
  listShifts,
  createShift,
  updateShift,
  deleteShift,
  assignShift,
  removeAssignment,
  getMyShift
} from '../controllers/shiftController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Self view (before other routes)
router.get('/me', getMyShift);

router.route('/')
  .get(listShifts)
  .post(authorize('admin', 'hr', 'manager'), createShift);

router.route('/:id')
  .put(authorize('admin', 'hr'), updateShift)
  .delete(authorize('admin', 'hr'), deleteShift);

router.post('/assign', authorize('admin', 'hr', 'manager'), assignShift);
router.delete('/assignments/:id', authorize('admin', 'hr'), removeAssignment);

export default router;
