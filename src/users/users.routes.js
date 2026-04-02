import express from 'express';
import * as usersController from './users.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import requireRole from '../middleware/role.middleware.js';

const router = express.Router();

// All routes here require authentication and 'admin' role
router.use(requireAuth, requireRole('admin'));

router.get('/', usersController.getAllUsers);
router.get('/:id', usersController.getUserById);
router.patch('/:id', usersController.updateUserStatus);
router.delete('/:id', usersController.deactivateUser);

export default router;
