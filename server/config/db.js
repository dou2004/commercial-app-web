// db.js
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '93479401',
  database: process.env.DB_NAME || 'ecommerce_db',
  JWT_SECRET: process.env.JWT_SECRET || 'mysecretkey',
});

export default pool;
