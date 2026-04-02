import express from 'express';
import * as authController from './auth.controller.js';
import { validate, registerSchema, loginSchema } from './auth.validation.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.get('/me', requireAuth, authController.getMe);

export default router;
