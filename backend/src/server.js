import express from 'express';
import session from 'express-session';
import { pool } from './db.js';
import { authRouter } from './auth.js';
import { ordersRouter } from './orders.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '48kb' }));
app.use(session({
  name: 'centinela.sid',
  secret: process.env.SESSION_SECRET || 'solo-desarrollo-configurar-env',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 1000 * 60 * 60 * 6 },
}));
app.get('/api/health', async (_req, res, next) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'postgres' }); }
  catch (err) { next(err); }
});
app.get('/api/products', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT id,name,category,seller,price,stock,active
      FROM products WHERE active=TRUE ORDER BY id`);
    res.json({ products: rows });
  } catch (err) { next(err); }
});
app.use('/api/auth', authRouter);
app.use('/api', ordersRouter);
app.use((err, _req, res, _next) => {
  console.error('API error:', err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});
const port = Number(process.env.PORT || 3001);
app.listen(port, '0.0.0.0', () => console.log(`API Centinela escuchando en ${port}`));
