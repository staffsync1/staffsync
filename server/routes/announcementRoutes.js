import express from 'express';
import {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcementController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(listAnnouncements)
  .post(authorize('admin', 'hr', 'manager'), createAnnouncement);

router.route('/:id')
  .put(authorize('admin', 'hr', 'manager'), updateAnnouncement)
  .delete(authorize('admin', 'hr', 'manager'), deleteAnnouncement);

export default router;
