import express from 'express';
import {
  applyLeave,
  getMyLeaves,
  listLeaves,
  getPendingLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveBalances
} from '../controllers/leaveController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Self actions
router.post('/', applyLeave);
router.get('/me', getMyLeaves);
router.put('/:id/cancel', cancelLeave);

// Management actions (order matters: /pending before /:id patterns)
router.get('/pending', authorize('admin', 'hr', 'manager'), getPendingLeaves);
router.get('/', authorize('admin', 'hr', 'manager'), listLeaves);
router.put('/:id/approve', authorize('admin', 'hr', 'manager'), approveLeave);
router.put('/:id/reject', authorize('admin', 'hr', 'manager'), rejectLeave);

// Balances for a specific employee — also reachable via GET /api/leave-balances/:employeeId
router.get('/:employeeId', authorize('admin', 'hr'), getLeaveBalances);

export default router;
