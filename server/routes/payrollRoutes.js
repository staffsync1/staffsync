import express from 'express';
import {
  listPayroll,
  getMyPayroll,
  getPayroll,
  createPayroll,
  updatePayroll,
  updatePayrollStatus,
  getPayrollSummary
} from '../controllers/payrollController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Self view (must come before /:id)
router.get('/me', getMyPayroll);

// Summary (must come before /:id)
router.get('/summary', authorize('admin', 'hr'), getPayrollSummary);

router.route('/')
  .get(authorize('admin', 'hr'), listPayroll)
  .post(authorize('admin', 'hr'), createPayroll);

router.route('/:id')
  .get(getPayroll)
  .put(authorize('admin', 'hr'), updatePayroll);

router.put('/:id/status', authorize('admin', 'hr'), updatePayrollStatus);

export default router;
