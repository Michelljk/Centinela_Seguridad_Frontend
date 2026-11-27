import { users, reports, sales } from './dashboard-data.js';
import { products } from './data.js';
// Cada pestaña del panel exporta las mismas columnas que muestra su tabla.
const headers = {
  users: ['Usuario', 'Correo', 'Rol', 'Registro', 'Estado'],
  products: ['Producto', 'Vendedor', 'Categoría', 'Precio', 'Stock', 'Estado'],
  sales: ['Pedido', 'Cliente', 'Producto', 'Enviar a', 'Cantidad', 'Importe', 'Estado', 'Pago'],
  reports: ['Reporte', 'Motivo', 'Reportado por', 'Fecha', 'Estado'],
};
const rows = {
  users: () => users.map((user) => [user.name, user.email, user.role, user.registered, user.status]),
  products: () => products.map((product) => [product.name, product.seller, product.category, product.price, product.stock, 'Publicado']),
  sales: () => sales.map((sale) => [sale.id, sale.buyer, sale.productId, sale.address ?? '', sale.units, sale.unitPrice * sale.units, sale.status, sale.payment ?? '']),
  reports: () => reports.map((report) => [report.subject, report.reason, report.reporter, report.date, report.status]),
};
export const csvRows = (tab) => [headers[tab] ?? headers.users, ...(rows[tab] ?? rows.users)()];
