import { Pool } from 'pg';

// Initialize the database connection pool using environment variables
// Vercel and Supabase provide DATABASE_URL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false // Required for most cloud providers
  }
});

// Helper function to convert SQLite ? placeholders to PostgreSQL $1, $2, etc.
function convertPlaceholders(query) {
  let index = 1;
  return query.replace(/\?/g, () => `$${index++}`);
}

// Wrapper to use async/await with pg
export async function runQuery(query, params = []) {
  const convertedQuery = convertPlaceholders(query);
  const result = await pool.query(convertedQuery, params);
  return { id: result.insertId || (result.rows[0] ? result.rows[0].id : null), changes: result.rowCount };
}

export async function getQuery(query, params = []) {
  const convertedQuery = convertPlaceholders(query);
  const result = await pool.query(convertedQuery, params);
  return result.rows[0];
}

export async function allQuery(query, params = []) {
  const convertedQuery = convertPlaceholders(query);
  const result = await pool.query(convertedQuery, params);
  return result.rows;
}

export function getDb() {
  return pool;
}
