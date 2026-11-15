/** Prueba de integración HTTP: ejecutar solo cuando Docker está levantado. */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const base = process.env.API_BASE || 'http://localhost:3001/api';
const unique = randomBytes(6).toString('hex');
const password = 'TemporalPrueba2026!';
async function request(path, body, cookie = '') {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const response = await fetch(`${base}${path}`, { method: body === undefined ? 'GET' : 'POST', headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data, cookie: response.headers.get('set-cookie')?.split(';')[0] || cookie };
}
async function main() {
  const health = await request('/health');
  assert.equal(health.status, 200, 'PostgreSQL no responde correctamente');
  console.log('OK: salud de API/PostgreSQL');
  const unauthorized = await request('/orders', { items: [{ productId: 3, quantity: 1 }] });
  assert.equal(unauthorized.status, 401);
  console.log('OK: pedidos requieren sesión');
  const users = [`test1-${unique}@example.test`, `test2-${unique}@example.test`];
  for (const [idx, email] of users.entries()) {
    const r = await request('/auth/register', { name: `Comprador de Prueba ${idx + 1}`, email, password });
    assert.equal(r.status, 201, JSON.stringify(r.data));
  }
  console.log('OK: registro de dos compradores');
  const badLogin = await request('/auth/login', { email: users[0], password: 'incorrecta' });
  assert.equal(badLogin.status, 401);
  const login1 = await request('/auth/login', { email: users[0], password });
  const login2 = await request('/auth/login', { email: users[1], password });
  assert.equal(login1.status, 200, JSON.stringify(login1.data));
  assert.equal(login2.status, 200, JSON.stringify(login2.data));
  assert.ok(login1.cookie.includes('centinela.sid='));
  console.log('OK: autenticación y cookies');
  const stockBefore = await request('/products');
  const item = stockBefore.data.products.find(p => p.id === 3);
  assert.ok(item && item.stock > 0, 'Debe quedar stock del producto 3; restaurar datos si es necesario');
  const invalid = await request('/orders', { items: [{ productId: 3, quantity: 0 }] }, login1.cookie);
  assert.equal(invalid.status, 400);
  const created = await request('/orders', { items: [{ productId: 3, quantity: 1 }] }, login1.cookie);
  assert.equal(created.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.invoice.items[0].productId, 3);
  assert.equal(created.data.invoice.items[0].unitPrice, item.price);
  console.log('OK: pedido, factura y precio desde Postgres');
  const detail1 = await request(`/invoices/${created.data.invoice.id}`, undefined, login1.cookie);
  const detail2 = await request(`/invoices/${created.data.invoice.id}`, undefined, login2.cookie);
  assert.equal(detail1.status, 200);
  assert.equal(detail2.status, 404);
  console.log('OK: autorización por propietario (IDOR mitigado)');
  const stockAfter = await request('/products');
  assert.equal(stockAfter.data.products.find(p => p.id === 3).stock, item.stock - 1);
  const list2 = await request('/invoices', undefined, login2.cookie);
  assert.equal(list2.status, 200);
  assert.ok(!list2.data.invoices.some(i => i.id === created.data.invoice.id));
  console.log('OK: disminución de stock e historial aislado');
  console.log('PRUEBA HTTP COMPLETA. Los escenarios de recuperación requieren revisar logs manualmente.');
}
main().catch(error => { console.error('ERROR:', error); process.exitCode = 1; });
