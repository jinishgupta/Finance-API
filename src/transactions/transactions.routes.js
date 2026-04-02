import express from 'express';
import * as transactionsController from './transactions.controller.js';
import { validateQuery, createTransactionSchema, updateTransactionSchema, queryParamsSchema } from './transactions.validation.js';
import { validate } from '../auth/auth.validation.js';
import requireAuth from '../middleware/auth.middleware.js';
import requireRole from '../middleware/role.middleware.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', validateQuery(queryParamsSchema), transactionsController.getAllTransactions);
router.get('/:id', transactionsController.getTransactionById);

// Analyst and Admin can create and update
router.post('/', requireRole('analyst', 'admin'), validate(createTransactionSchema), transactionsController.createTransaction);
router.patch('/:id', requireRole('analyst', 'admin'), validate(updateTransactionSchema), transactionsController.updateTransaction);

// Only Admin can delete
router.delete('/:id', requireRole('admin'), transactionsController.deleteTransaction);

export default router;
