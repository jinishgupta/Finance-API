import { pool } from '../database/db.js';

class DashboardService {
  async getSummary() {
    const query = `
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense,
        (SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) - SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END)) as balance
      FROM transactions 
      WHERE is_deleted = false
    `;
    const result = await pool.query(query);
    
    // Convert string aggregations to numbers
    const summary = result.rows[0];
    return {
      total_income: parseFloat(summary.total_income || 0),
      total_expense: parseFloat(summary.total_expense || 0),
      balance: parseFloat(summary.balance || 0)
    };
  }

  async getByCategory() {
    const query = `
      SELECT category, type, SUM(amount) as total_amount
      FROM transactions
      WHERE is_deleted = false
      GROUP BY category, type
      ORDER BY total_amount DESC
    `;
    const result = await pool.query(query);
    
    return result.rows.map(row => ({
      ...row,
      total_amount: parseFloat(row.total_amount)
    }));
  }

  async getTrends(period) {
    let dateTruncPeriod = 'month';
    if (period === 'weekly') dateTruncPeriod = 'week';
    if (period === 'daily') dateTruncPeriod = 'day';

    const query = `
      SELECT 
        DATE_TRUNC($1, date) as period_date,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions
      WHERE is_deleted = false
      GROUP BY period_date
      ORDER BY period_date ASC
    `;
    const result = await pool.query(query, [dateTruncPeriod]);

    return result.rows.map(row => ({
      period_date: row.period_date,
      total_income: parseFloat(row.total_income || 0),
      total_expense: parseFloat(row.total_expense || 0)
    }));
  }

  async getRecent(limit = 5) {
    const query = `
      SELECT t.id, t.amount, t.type, t.category, t.date, t.description, u.name as created_by_name
      FROM transactions t
      LEFT JOIN users u ON t.created_by = u.id
      WHERE t.is_deleted = false
      ORDER BY t.created_at DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  }
}

export default new DashboardService();
