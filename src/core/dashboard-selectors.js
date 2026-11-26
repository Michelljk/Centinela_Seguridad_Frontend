import { products } from './data.js';
import { sales, orders, reviews, statusClass, getProduct, inventario } from './dashboard-data.js';
// Selectores que cruzan el catálogo con las ventas y los pedidos.
// Cuando hay sesión de gestor se usa el inventario de la API (incluye pausadas);
// sin él, el catálogo público de la maqueta.
const coleccion = () => (inventario.length ? inventario : products);
export const sellerProducts = (sellerName) => coleccion().filter((product) => product.seller === sellerName);
const withProduct = (record) => ({
  ...record,
  product: getProduct(record.productId) ?? {
    id: record.productId ?? 0, name: record.productName ?? 'Producto retirado', image: '', category: record.category ?? '',
  },
  amount: record.unitPrice !== undefined ? record.unitPrice * record.units : record.total,
  tone: statusClass(record.status),
});
export const sellerSales = (sellerName) => {
  const owned = new Set(sellerProducts(sellerName).map((product) => product.id));
  return sales.map(withProduct).filter((sale) => owned.has(sale.productId));
};
export const allSales = () => sales.map(withProduct);
export const salesSummary = (records) => {
  const total = records.reduce((sum, record) => sum + record.amount, 0);
  const units = records.reduce((sum, record) => sum + record.units, 0);
  return { total, units, average: units ? Math.round(total / records.length) : 0 };
};
// Ordena por unidades vendidas e incluye los productos sin ventas.
export const favorites = (records, catalog = []) => {
  const ranking = records.reduce((accumulator, record) => {
    const current = accumulator.get(record.productId) ?? { name: record.product.name, units: 0, revenue: 0 };
    accumulator.set(record.productId, { ...current, units: current.units + record.units, revenue: current.revenue + record.amount });
    return accumulator;
  }, new Map());
  catalog.forEach((product) => {
    if (!ranking.has(product.id)) ranking.set(product.id, { name: product.name, units: 0, revenue: 0 });
  });
  return [...ranking.values()].sort((a, b) => b.units - a.units || b.revenue - a.revenue || a.name.localeCompare(b.name));
};
export const ordersView = () => orders.map(withProduct);
export const reviewsView = () =>
  reviews.map((review) => ({ ...review, product: getProduct(review.productId), tone: statusClass('Completado') }));
export const productsView = (sellerName) => (sellerName ? sellerProducts(sellerName) : coleccion());
