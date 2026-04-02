import "dotenv/config";
import express from 'express';
import cors from 'cors';
import { pool } from './src/database/db.js';
import { initializeDB } from './src/database/init.js';
import logger from './src/utils/logger.js';
import errorHandler from './src/middleware/error.middleware.js';

// Routes
import authRoutes from './src/auth/auth.routes.js';
import usersRoutes from './src/users/users.routes.js';
import transactionsRoutes from './src/transactions/transactions.routes.js';
import dashboardRoutes from './src/dashboard/dashboard.routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global Error Handler
app.use(errorHandler);

const startServer = async () => {
  try {
    // Check DB connection
    const client = await pool.connect();
    logger.info('Connected to PostgreSQL successfully.');
    client.release();

    // Initialize Database (Create tables if not exists)
    await initializeDB();

    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();
