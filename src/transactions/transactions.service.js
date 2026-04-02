import { pool } from '../database/db.js';
import AppError from '../utils/appError.js';

class TransactionsService {
  async createTransaction(userId, data) {
    const { amount, type, category, date, description } = data;
    const query = `
      INSERT INTO transactions (created_by, amount, type, category, date, description)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const result = await pool.query(query, [userId, amount, type, category, date, description]);
    return result.rows[0];
  }

  async getAllTransactions(filters) {
    const { type, category, from, to, q, page = 1, limit = 10 } = filters;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM transactions WHERE is_deleted = false';
    let countQuery = 'SELECT COUNT(*) FROM transactions WHERE is_deleted = false';
    const values = [];
    const countValues = [];
    let counter = 1;

    if (type) {
      const typeFilter = ` AND type = $${counter}`;
      query += typeFilter;
      countQuery += typeFilter;
      values.push(type);
      countValues.push(type);
      counter++;
    }

    if (category) {
      const categoryFilter = ` AND category = $${counter}`;
      query += categoryFilter;
      countQuery += categoryFilter;
      values.push(category);
      countValues.push(category);
      counter++;
    }

    if (from) {
      const fromFilter = ` AND date >= $${counter}`;
      query += fromFilter;
      countQuery += fromFilter;
      values.push(from);
      countValues.push(from);
      counter++;
    }

    if (to) {
      const toFilter = ` AND date <= $${counter}`;
      query += toFilter;
      countQuery += toFilter;
      values.push(to);
      countValues.push(to);
      counter++;
    }

    if (q) {
      const qFilter = ` AND (description ILIKE $${counter} OR category ILIKE $${counter})`;
      query += qFilter;
      countQuery += qFilter;
      const qSearch = `%${q}%`;
      values.push(qSearch);
      countValues.push(qSearch);
      counter++;
    }

    query += ` ORDER BY date DESC LIMIT $${counter++} OFFSET $${counter}`;
    values.push(limit, offset);

    const [result, countResult] = await Promise.all([
      pool.query(query, values),
      pool.query(countQuery, countValues)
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

  async getTransactionById(id) {
    const query = 'SELECT * FROM transactions WHERE id = $1 AND is_deleted = false';
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      throw new AppError('Transaction not found', 404, 'NOT_FOUND');
    }

    return result.rows[0];
  }

  async updateTransaction(id, updateData) {
    const fields = [];
    const values = [];
    let counter = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        fields.push(`${key} = $${counter}`);
        values.push(value);
        counter++;
      }
    }

    if (fields.length === 0) {
      throw new AppError('No valid fields provided for update', 400, 'BAD_REQUEST');
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE transactions 
      SET ${fields.join(', ')} 
      WHERE id = $${counter} AND is_deleted = false 
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new AppError('Transaction not found', 404, 'NOT_FOUND');
    }

    return result.rows[0];
  }

  async deleteTransaction(id) {
    const query = `
      UPDATE transactions 
      SET is_deleted = true, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $1 AND is_deleted = false 
      RETURNING id
    `;
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      throw new AppError('Transaction not found', 404, 'NOT_FOUND');
    }

    return result.rows[0];
  }
}

export default new TransactionsService();
