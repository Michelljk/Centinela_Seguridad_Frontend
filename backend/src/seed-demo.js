import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { pool } from './db.js';

// Los seis productos coinciden con los IDs y precios del catálogo de develop.
const products = [
  [1, 'MacBook Air M3', 'Laptops', 'Nexo Digital', 24999, 12],
  [2, 'Sony WH-1000XM5', 'Audio', 'Audio Lab', 6999, 8],
  [3, 'Keychron K2 Pro', 'Periféricos', 'Nexo Digital', 2399, 24],
  [4, 'LG UltraGear 27”', 'Monitores', 'Pixel Store', 8299, 6],
  [5, 'GeForce RTX 4070 Super', 'Componentes', 'PC Forge', 13999, 4],
  [6, 'Logitech MX Master 3S', 'Periféricos', 'Nexo Digital', 1899, 16],
];

async function main() {
  for (const [id, name, category, seller, price, stock] of products) {
    await pool.query(`INSERT INTO products(id,name,category,seller,price,stock)
      VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`, [id, name, category, seller, price, stock]);
  }
  if (process.env.DEMO_SEED === 'true') {
    const password = process.env.DEMO_PASSWORD || 'Centinela2026!';
    const hash = await bcrypt.hash(password, 12);
    const users = [
      ['Comprador de prueba', 'comprador@centinela.test', 'buyer'],
      ['Comprador segundo', 'comprador2@centinela.test', 'buyer'],
      ['Vendedor de prueba', 'vendedor@centinela.test', 'seller'],
      ['Administrador de prueba', 'admin@centinela.test', 'admin'],
    ];
    for (const [name, email, role] of users) {
      await pool.query(`INSERT INTO users(id,name,email,password_hash,role)
        VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`,
      [randomUUID(), name, email, hash, role]);
    }
    console.log('Datos de laboratorio listos. Cuentas demo activadas.');
  } else {
    console.log('Catálogo de demostración inicializado (sin cuentas demo).');
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => pool.end());
