import { Router } from 'express';
import { pool } from './db.js';
import { requireBuyer, requireBuyerOrAdmin } from './auth.js';
import { calculateTotals, normalizeItems, toCents, toMoney } from './pricing.js';

export const ordersRouter = Router();

class PurchaseError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function isId(value) { return /^[1-9][0-9]{0,17}$/.test(String(value)); }

export async function invoiceDetails(invoiceId, user) {
  const { rows } = await pool.query(`
    SELECT i.id, i.number, i.created_at, o.id AS order_id, o.buyer_id,
      o.subtotal, o.shipping, o.total, o.status, u.name AS buyer_name, u.email AS buyer_email
    FROM invoices i JOIN orders o ON o.id = i.order_id JOIN users u ON u.id = o.buyer_id
    WHERE i.id = $1 AND (o.buyer_id = $2 OR $3 = 'admin')`, [invoiceId, user.id, user.role]);
  if (!rows.length) return null;
  const invoice = rows[0];
  const items = await pool.query(`SELECT product_id, product_name, product_category, seller,
    quantity, unit_price, line_total FROM order_items WHERE order_id=$1 ORDER BY id`, [invoice.order_id]);
  return {
    id: String(invoice.id), orderId: String(invoice.order_id), number: invoice.number,
    createdAt: invoice.created_at, status: invoice.status,
    buyer: { name: invoice.buyer_name, email: invoice.buyer_email },
    subtotal: invoice.subtotal, shipping: invoice.shipping, total: invoice.total,
    items: items.rows.map(item => ({
      productId: item.product_id, name: item.product_name, category: item.product_category,
      seller: item.seller, quantity: item.quantity, unitPrice: item.unit_price, lineTotal: item.line_total,
    })),
  };
}

ordersRouter.post('/orders', requireBuyer, async (req, res, next) => {
  let items;
  try { items = normalizeItems(req.body?.items); }
  catch (err) { return res.status(400).json({ error: err.message }); }
  let client;
  let invoiceId;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const lines = [];
    // Bloquear filas en orden fijo para reducir deadlocks entre pedidos simultáneos.
    for (const item of items) {
      const result = await client.query(`SELECT id,name,category,seller,price,stock,active
        FROM products WHERE id=$1 FOR UPDATE`, [item.productId]);
      const product = result.rows[0];
      if (!product || !product.active) throw new PurchaseError(404, `Producto ${item.productId} no disponible.`);
      if (product.stock < item.quantity) throw new PurchaseError(409, `Stock insuficiente para ${product.name}.`);
      lines.push({ ...product, quantity: item.quantity, unitPrice: product.price });
    }
    const totals = calculateTotals(lines);
    const inserted = await client.query(`INSERT INTO orders(buyer_id,subtotal,shipping,total)
      VALUES ($1,$2,$3,$4) RETURNING id`, [req.session.user.id, totals.subtotal, totals.shipping, totals.total]);
    const orderId = inserted.rows[0].id;
    for (const line of lines) {
      await client.query('UPDATE products SET stock=stock-$1 WHERE id=$2', [line.quantity, line.id]);
      const amount = toMoney(toCents(line.price) * line.quantity);
      await client.query(`INSERT INTO order_items(order_id,product_id,product_name,product_category,seller,quantity,unit_price,line_total)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [orderId, line.id, line.name, line.category, line.seller, line.quantity, line.price, amount]);
    }
    const number = `TM-${new Date().getUTCFullYear()}-${String(orderId).padStart(6, '0')}`;
    const result = await client.query('INSERT INTO invoices(order_id,number) VALUES($1,$2) RETURNING id', [orderId, number]);
    invoiceId = result.rows[0].id;
    await client.query('COMMIT');
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    if (err instanceof PurchaseError) return res.status(err.status).json({ error: err.message });
    return next(err);
  } finally { client?.release(); }
  try {
    const invoice = await invoiceDetails(invoiceId, req.session.user);
    return res.status(201).json({ invoice });
  } catch (err) {
    // La transacción ya se confirmó: no se vuelve a crear el pedido si falla obtener la factura.
    return res.status(201).json({ invoiceId: String(invoiceId), warning: 'Pedido confirmado. Consulta la factura en Mis facturas.' });
  }
});

ordersRouter.get('/invoices', requireBuyerOrAdmin, async (req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT i.id, i.number, i.created_at, o.total, o.status
      FROM invoices i JOIN orders o ON o.id = i.order_id
      WHERE (o.buyer_id=$1 OR $2='admin') ORDER BY i.created_at DESC LIMIT 100`,
    [req.session.user.id, req.session.user.role]);
    res.json({ invoices: rows.map(row => ({ ...row, id: String(row.id) })) });
  } catch (err) { next(err); }
});
ordersRouter.get('/invoices/:id', requireBuyerOrAdmin, async (req, res, next) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Identificador de factura inválido.' });
  try {
    const invoice = await invoiceDetails(req.params.id, req.session.user);
    if (!invoice) return res.status(404).json({ error: 'Factura no encontrada.' });
    res.json({ invoice });
  } catch (err) { next(err); }
});
ordersRouter.get('/orders/:id', requireBuyerOrAdmin, async (req, res, next) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Identificador inválido.' });
  try {
    const result = await pool.query(`SELECT i.id FROM invoices i JOIN orders o ON o.id=i.order_id
      WHERE o.id=$1 AND (o.buyer_id=$2 OR $3='admin')`,
    [req.params.id, req.session.user.id, req.session.user.role]);
    if (!result.rows.length) return res.status(404).json({ error: 'Pedido no encontrado.' });
    res.json({ invoice: await invoiceDetails(result.rows[0].id, req.session.user) });
  } catch (err) { next(err); }
});

// Ruta de laboratorio OPCIONAL: IDOR intencional, limitada a cuentas de demostración.
// Se deshabilita por defecto y no se utiliza desde el frontend normal.
ordersRouter.get('/lab/invoices/:id', async (req, res, next) => {
  if (process.env.ENABLE_IDOR_LAB !== 'true') return res.status(404).json({ error: 'No disponible.' });
  const user = req.session.user;
  if (!user || user.role !== 'buyer' || !['comprador@centinela.test', 'comprador2@centinela.test'].includes(user.email)) {
    return res.status(403).json({ error: 'Solo cuentas ficticias autorizadas del laboratorio.' });
  }
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Identificador inválido.' });
  try {
    // VULNERABILIDAD ACADÉMICA: la consulta omite verificar que buyer_id == user.id.
    const invoice = await invoiceDetails(req.params.id, { ...user, role: 'admin' });
    if (!invoice || !['comprador@centinela.test', 'comprador2@centinela.test'].includes(invoice.buyer.email)) {
      return res.status(404).json({ error: 'Factura demo no encontrada.' });
    }
    res.json({ invoice, lab: 'IDOR_DEMOSTRACION' });
  } catch (err) { next(err); }
});
