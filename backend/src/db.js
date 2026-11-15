import pg from 'pg';
const { Pool } = pg;

export const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'centinela',
  password: process.env.PGPASSWORD || 'centinela_dev',
  database: process.env.PGDATABASE || 'centinela',
  max: 10,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => console.error('Error en conexión inactiva PostgreSQL:', err.message));
