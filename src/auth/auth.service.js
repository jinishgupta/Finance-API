import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../database/db.js';
import config from '../config/env.js';
import AppError from '../utils/appError.js';

class AuthService {
  async register(data) {
    const { name, email, password, role } = data;
    
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const query = `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, status, created_at
    `;
    const result = await pool.query(query, [name, email, passwordHash, role]);
    
    return result.rows[0];
  }

  async login(email, password) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    
    const user = result.rows[0];
    
    if (!user || user.status === 'inactive') {
      throw new AppError('Invalid credentials or account inactive', 401, 'UNAUTHORIZED');
    }
    
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid credentials', 401, 'UNAUTHORIZED');
    }
    
    const payload = { id: user.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
    
    delete user.password_hash;
    
    return { user, token };
  }

  async getMe(userId) {
    const query = 'SELECT id, name, email, role, status, created_at FROM users WHERE id = $1';
    const result = await pool.query(query, [userId]);
    
    if (result.rows.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    
    return result.rows[0];
  }
}

export default new AuthService();
