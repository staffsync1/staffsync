import express from 'express';
import {
  checkIn,
  checkOut,
  getTodayAttendance,
  getMyAttendance,
  listAttendance,
  createAttendance,
  updateAttendance
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Self actions (all roles)
router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get('/today', getTodayAttendance);
router.get('/me', getMyAttendance);

// Management actions
router.route('/')
  .get(authorize('admin', 'hr', 'manager'), listAttendance)
  .post(authorize('admin', 'hr'), createAttendance);

router.put('/:id', authorize('admin', 'hr'), updateAttendance);

export default router;
