import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { pool } from './db.js';

export const authRouter = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const resetHash = token => createHash('sha256').update(token).digest('hex');
const sessionUser = user => ({ id: user.id, name: user.name, email: user.email, role: user.role });

const delayMs = ms => new Promise(resolve => setTimeout(resolve, ms));

authRouter.post('/register', async (req, res, next) => {
  try {
    const body = req.body || {};
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = body.password;
    if (name.length < 2 || name.length > 150 || email.length > 254 || !emailPattern.test(email)
        || typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Revisa nombre, correo y contraseña (mínimo 8 caracteres).' });
    }
    const hash = await bcrypt.hash(password, 12);
    await pool.query('INSERT INTO users (id,name,email,password_hash,role) VALUES ($1,$2,$3,$4,$5)',
      [randomUUID(), name, email, hash, 'buyer']);
    return res.status(201).json({ message: 'Cuenta de comprador creada correctamente.' });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'No se pudo registrar el correo indicado.' });
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = body.password;
    if (!email || typeof password !== 'string' || password.length > 128) {
      return res.status(400).json({ error: 'Escribe tu correo y contraseña.' });
    }
    const { rows } = await pool.query('SELECT id,name,email,role,password_hash,active FROM users WHERE email = $1', [email]);
    const user = rows[0];
    const matches = user && user.active && await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      await delayMs(120);
      return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
    }
    // Regeneración para evitar fijación de sesión.
    req.session.regenerate(err => {
      if (err) return next(err);
      req.session.user = sessionUser(user);
      req.session.save(errSave => errSave ? next(errSave) : res.json({ user: req.session.user }));
    });
  } catch (err) { next(err); }
});

authRouter.get('/me', (req, res) => res.json({ user: req.session.user || null }));
authRouter.post('/logout', (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('centinela.sid');
    res.json({ message: 'Sesión cerrada.' });
  });
});

authRouter.post('/forgot-password', async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const generic = { message: 'Si existe la cuenta, se generarán instrucciones de recuperación.' };
    if (!email || email.length > 254 || !emailPattern.test(email)) return res.json(generic);
    const { rows } = await pool.query('SELECT id FROM users WHERE email = $1 AND active = TRUE', [email]);
    if (rows.length) {
      const token = randomBytes(32).toString('hex');
      await pool.query(`INSERT INTO password_resets(user_id,token_hash,expires_at)
        VALUES($1,$2,NOW()+INTERVAL '15 minutes')`, [rows[0].id, resetHash(token)]);
      if (process.env.DEV_SHOW_RESET_LINK === 'true') {
        const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
        console.log(`[LABORATORIO] Enlace de recuperación para ${email}: ${appUrl}/?token=${token}#/forgot-password`);
      }
      // No se envían correos reales. En un sistema real debe integrarse un proveedor de correo.
    }
    res.json(generic);
  } catch (err) { next(err); }
});

authRouter.post('/reset-password', async (req, res, next) => {
  const token = req.body?.token;
  const password = req.body?.password;
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)
      || typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Enlace o contraseña inválidos.' });
  }
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const { rows } = await client.query(`SELECT id,user_id FROM password_resets
      WHERE token_hash=$1 AND used_at IS NULL AND expires_at > NOW() FOR UPDATE`, [resetHash(token)]);
    if (!rows.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Enlace caducado o ya utilizado.' });
    }
    const hash = await bcrypt.hash(password, 12);
    await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, rows[0].user_id]);
    await client.query('UPDATE password_resets SET used_at=NOW() WHERE user_id=$1 AND used_at IS NULL', [rows[0].user_id]);
    await client.query('COMMIT');
    res.json({ message: 'Contraseña actualizada.' });
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    next(err);
  } finally { client?.release(); }
});

export function requireBuyer(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Debes iniciar sesión para comprar.' });
  if (req.session.user.role !== 'buyer') return res.status(403).json({ error: 'Solo los compradores pueden confirmar pedidos.' });
  next();
}
export function requireBuyerOrAdmin(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Debes iniciar sesión.' });
  if (!['buyer','admin'].includes(req.session.user.role)) return res.status(403).json({ error: 'Acceso no autorizado.' });
  next();
}
