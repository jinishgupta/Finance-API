import pg from 'pg';
import config from '../config/env.js';
import logger from '../utils/logger.js';

// Parse PostgreSQL DECIMAL/NUMERIC (OID 1700) safely directly to JavaScript Floats globally
pg.types.setTypeParser(1700, (val) => parseFloat(val));


const { Pool } = pg;
export const pool = new Pool(config.db);

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
  process.exit(-1);
});

export const query = (text, params) => pool.query(text, params);
