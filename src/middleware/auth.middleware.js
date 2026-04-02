import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import AppError from '../utils/appError.js';
import { pool } from '../database/db.js';

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication token missing or invalid', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.split(' ')[1];
    
    const decoded = jwt.verify(token, config.jwtSecret);
    
    // Check if user still exists and is active
    const result = await pool.query('SELECT id, email, role, status FROM users WHERE id = $1', [decoded.id]);
    const user = result.rows[0];

    if (!user) {
      throw new AppError('User belonging to this token no longer exists', 401, 'UNAUTHORIZED');
    }

    if (user.status === 'inactive') {
      throw new AppError('User account is deactivated', 403, 'FORBIDDEN');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
    } else {
      next(err);
    }
  }
};

export default requireAuth;
