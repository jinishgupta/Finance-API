import { pool } from '../database/db.js';
import AppError from '../utils/appError.js';

class UsersService {
  async getAllUsers(page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const query = `
      SELECT id, name, email, role, status, created_at 
      FROM users
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const countQuery = 'SELECT COUNT(*) FROM users';

    const [result, countResult] = await Promise.all([
      pool.query(query, [limit, offset]),
      pool.query(countQuery)
    ]);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: result.rows,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    };
  }

  async getUserById(id) {
    const query = 'SELECT id, name, email, role, status, created_at FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    return result.rows[0];
  }

  async updateUserStatus(id, updateData) {
    const { role, status } = updateData;
    
    let updates = [];
    let values = [];
    let counter = 1;

    if (role) {
      updates.push(`role = $${counter++}`);
      values.push(role);
    }
    
    if (status) {
      updates.push(`status = $${counter++}`);
      values.push(status);
    }

    if (updates.length === 0) {
      throw new AppError('No valid fields provided for update', 400, 'BAD_REQUEST');
    }

    values.push(id);
    const query = `
      UPDATE users 
      SET ${updates.join(', ')} 
      WHERE id = $${counter} 
      RETURNING id, name, email, role, status
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    return result.rows[0];
  }

  async deactivateUser(id) {
    const query = `
      UPDATE users 
      SET status = 'inactive' 
      WHERE id = $1 
      RETURNING id, status
    `;
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    return result.rows[0];
  }
}

export default new UsersService();
