import express from 'express';
import * as dashboardController from './dashboard.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = express.Router();

// All roles can access dashboard endpoints
router.use(requireAuth);

router.get('/summary', dashboardController.getSummary);
router.get('/by-category', dashboardController.getByCategory);
router.get('/trends', dashboardController.getTrends);
router.get('/recent', dashboardController.getRecent);

export default router;
