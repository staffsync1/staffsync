import express from 'express';
import {
  listUsers,
  getUser,
  updateUserRole,
  updateUserStatus,
  deleteUser
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.route('/')
  .get(listUsers);

router.route('/:id')
  .get(getUser)
  .delete(deleteUser);

router.put('/:id/role', updateUserRole);
router.put('/:id/status', updateUserStatus);

export default router;
