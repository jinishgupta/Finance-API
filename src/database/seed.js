import 'dotenv/config';
import { pool } from './db.js';
import bcrypt from 'bcryptjs';
import logger from '../utils/logger.js';
import { initializeDB } from './init.js';

const seedDB = async () => {
  try {
    logger.info('Starting database seeding...');
    
    // Ensure tables are created first
    await initializeDB();
    
    const userCheck = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count) > 0) {
      logger.info('Database already seeded. Skipping seed process.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    
    const adminHash = await bcrypt.hash('admin123', salt);
    const analystHash = await bcrypt.hash('analyst123', salt);
    const viewerHash = await bcrypt.hash('viewer123', salt);

    const usersQuery = `
      INSERT INTO users (name, email, password_hash, role, status)
      VALUES 
        ('Admin User', 'admin@finance.com', $1, 'admin', 'active'),
        ('Analyst User', 'analyst@finance.com', $2, 'analyst', 'active'),
        ('Viewer User', 'viewer@finance.com', $3, 'viewer', 'active')
      RETURNING id, role;
    `;

    const userRes = await pool.query(usersQuery, [adminHash, analystHash, viewerHash]);
    const users = userRes.rows;
    
    const adminId = users.find(u => u.role === 'admin').id;
    const analystId = users.find(u => u.role === 'analyst').id;

    const transactionsQuery = `
      INSERT INTO transactions (created_by, amount, type, category, date, description)
      VALUES 
        ($1, 5000.00, 'income', 'Salary', CURRENT_DATE - 15, 'Monthly salary'),
        ($1, 120.50, 'expense', 'Groceries', CURRENT_DATE - 14, 'Weekly groceries'),
        ($2, 300.00, 'expense', 'Utilities', CURRENT_DATE - 13, 'Electric and water bill'),
        ($2, 1000.00, 'income', 'Freelance', CURRENT_DATE - 10, 'Side project completion'),
        ($1, 50.00, 'expense', 'Entertainment', CURRENT_DATE - 9, 'Movie tickets'),
        ($1, 200.00, 'expense', 'Transportation', CURRENT_DATE - 7, 'Gas and toll'),
        ($2, 1500.00, 'income', 'Investments', CURRENT_DATE - 5, 'Dividend payout'),
        ($1, 80.00, 'expense', 'Groceries', CURRENT_DATE - 3, 'Mid-week restock'),
        ($2, 400.00, 'expense', 'Dining', CURRENT_DATE - 2, 'Dinner with team'),
        ($1, 60.00, 'expense', 'Healthcare', CURRENT_DATE - 1, 'Pharmacy');
    `;

    await pool.query(transactionsQuery, [adminId, analystId]);

    logger.info('Database seeded successfully.');
    process.exit(0);

  } catch (err) {
    logger.error('Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
