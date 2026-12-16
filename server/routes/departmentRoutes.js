import express from 'express';
import {
  listDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  assignEmployees
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(listDepartments)
  .post(authorize('admin', 'hr'), createDepartment);

router.route('/:id')
  .get(getDepartment)
  .put(authorize('admin', 'hr'), updateDepartment)
  .delete(authorize('admin', 'hr'), deleteDepartment);

router.put('/:id/assign', authorize('admin', 'hr'), assignEmployees);

export default router;
