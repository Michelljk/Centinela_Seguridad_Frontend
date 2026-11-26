import { products } from './data.js';
// Colecciones que alimentan los paneles de vendedor y administración.
// Con la API conectada, src/core/dashboard-api.js reemplaza su contenido en sitio
// (splice) con los datos reales de PostgreSQL; sin sesión o si el backend está
// apagado, conservan los valores de demostración para poder revisar el diseño.

// Estado de la fuente de datos, mostrado en la cabecera de los paneles.
export const panelEstado = { fuente: 'demo', cargando: false, error: null, ultimo: null };

// Inventario gestionable: incluye publicaciones pausadas y las propias del vendedor.
// Se rellena desde GET /api/products/manage.
export const inventario = [];

export const adminMetrics = {
  revenue: 284600,
  revenueChange: 24.8,
  users: 3842,
  newUsers: 148,
  publications: 1268,
  activePublications: 1102,
  openReports: 12,
};
export const salesTrends = {
  week: [['Lun', 48], ['Mar', 70], ['Mié', 56], ['Jue', 84], ['Vie', 64], ['Sáb', 93], ['Dom', 74]],
  month: [['S1', 54], ['S2', 68], ['S3', 61], ['S4', 86]],
  quarter: [['Ene', 58], ['Feb', 72], ['Mar', 66], ['Abr', 88], ['May', 78], ['Jun', 94]],
  year: [['2023', 55], ['2024', 70], ['2025', 82], ['2026', 96]],
};
export const trendOptions = [
  { value: 'week', label: 'Últimos 7 días' },
  { value: 'month', label: 'Últimos 30 días' },
  { value: 'quarter', label: 'Este trimestre' },
  { value: 'year', label: 'Este año' },
];
export const sales = [
  { id: 'TM-2026-00842', date: '2026-11-09', buyer: 'Alex García', productId: 3, units: 2, unitPrice: 2399, status: 'Completado' },
  { id: 'TM-2026-00841', date: '2026-11-08', buyer: 'Camila Torres', productId: 1, units: 1, unitPrice: 24999, status: 'En camino' },
  { id: 'TM-2026-00840', date: '2026-11-08', buyer: 'Diego Reyes', productId: 6, units: 3, unitPrice: 1899, status: 'Completado' },
  { id: 'TM-2026-00839', date: '2026-11-07', buyer: 'Lucía Morales', productId: 4, units: 1, unitPrice: 8299, status: 'Pendiente' },
  { id: 'TM-2026-00838', date: '2026-11-06', buyer: 'Sofía Núñez', productId: 3, units: 1, unitPrice: 2399, status: 'Completado' },
  { id: 'TM-2026-00837', date: '2026-11-05', buyer: 'Andrés Gil', productId: 2, units: 1, unitPrice: 6999, status: 'Completado' },
  { id: 'TM-2026-00836', date: '2026-11-04', buyer: 'Paulina Ruiz', productId: 6, units: 2, unitPrice: 1899, status: 'En camino' },
  { id: 'TM-2026-00835', date: '2026-11-03', buyer: 'Jorge Medina', productId: 1, units: 1, unitPrice: 24999, status: 'Completado' },
];
export const orders = [
  { id: 'TM-2026-00842', buyer: 'Alex García', productId: 3, units: 2, total: 4798, date: '2026-11-09', status: 'Entregado' },
  { id: 'TM-2026-00841', buyer: 'Camila Torres', productId: 1, units: 1, total: 24999, date: '2026-11-08', status: 'En camino' },
  { id: 'TM-2026-00840', buyer: 'Diego Reyes', productId: 6, units: 3, total: 5697, date: '2026-11-08', status: 'Entregado' },
  { id: 'TM-2026-00839', buyer: 'Lucía Morales', productId: 4, units: 1, total: 8299, date: '2026-11-07', status: 'Pendiente' },
  { id: 'TM-2026-00838', buyer: 'Sofía Núñez', productId: 3, units: 1, total: 2399, date: '2026-11-06', status: 'Entregado' },
  { id: 'TM-2026-00837', buyer: 'Andrés Gil', productId: 2, units: 1, total: 6999, date: '2026-11-05', status: 'En camino' },
];
export const reviews = [
  { author: 'María López', rating: 5, date: '2026-11-08', productId: 1, comment: 'Ligero, rápido y llega al día siguiente. Muy recomendado.' },
  { author: 'Carlos Ruiz', rating: 5, date: '2026-11-06', productId: 3, comment: 'Excelente acabado y la batería dura semanas enteras.' },
  { author: 'Ana Pérez', rating: 4, date: '2026-11-04', productId: 6, comment: 'Muy cómodo para trabajar todo el día, aunque me costó adaptarme al tamaño.' },
  { author: 'Luis Gómez', rating: 5, date: '2026-11-02', productId: 1, comment: 'La pantalla y el teclado son lo mejor que he usado.' },
  { author: 'Elena Díaz', rating: 4, date: '2026-10-29', productId: 3, comment: 'Cumple lo prometido. El formato compacto se siente raro al inicio.' },
  { author: 'Jorge Medina', rating: 5, date: '2026-10-27', productId: 6, comment: 'Atención rápida y empaque impecable.' },
];
export const users = [
  { id: 1, name: 'Alex García', email: 'alex.garcia@correo.com', role: 'Comprador', registered: '2026-11-13', status: 'Activo' },
  { id: 2, name: 'Nexo Digital', email: 'vendedor@correo.com', role: 'Vendedor', registered: '2026-11-12', status: 'Activo' },
  { id: 3, name: 'María López', email: 'maria.lopez@correo.com', role: 'Vendedor', registered: '2026-11-08', status: 'Pendiente' },
  { id: 4, name: 'Carlos Ruiz', email: 'carlos.ruiz@correo.com', role: 'Comprador', registered: '2026-11-07', status: 'Activo' },
  { id: 5, name: 'Lucía Morales', email: 'lucia.morales@correo.com', role: 'Comprador', registered: '2026-11-04', status: 'Activo' },
  { id: 6, name: 'Pixel Store', email: 'pixelstore@correo.com', role: 'Vendedor', registered: '2026-10-30', status: 'Inactivo' },
];
export const reports = [
  { id: 1, subject: 'Publicación #1248', reason: 'La imagen no coincide con la descripción.', reporter: 'Nexo Digital', date: '2026-11-12', status: 'Abierto' },
  { id: 2, subject: 'Usuario #0842', reason: 'Actividad inusual en el inicio de sesión.', reporter: 'Sistema', date: '2026-11-11', status: 'En revisión' },
  { id: 3, subject: 'Publicación #1170', reason: 'Producto duplicado en el catálogo.', reporter: 'María López', date: '2026-11-09', status: 'Abierto' },
  { id: 4, subject: 'Pedido #0790', reason: 'El comprador no recibió el artículo.', reporter: 'Diego Reyes', date: '2026-11-08', status: 'Resuelto' },
];
// Primero el inventario gestionable (ahí están las pausadas), luego el catálogo público.
export const getProduct = (productId) => {
  const id = Number(productId);
  return inventario.find((product) => product.id === id) ?? products.find((product) => product.id === id);
};
export const statusClass = (status) => {
  const normalized = String(status).toLowerCase();
  if (['completado', 'entregado', 'activo', 'publicado', 'resuelto'].includes(normalized)) return 'green';
  if (['abierto', 'en revisión', 'pendiente'].includes(normalized)) return 'orange';
  return 'red';
};

// Copia de los valores iniciales para volver a ellos si la API deja de responder.
const DEMO = {
  adminMetrics: { ...adminMetrics },
  salesTrends: Object.fromEntries(Object.entries(salesTrends).map(([clave, valor]) => [clave, valor.map((punto) => [...punto])])),
  sales: sales.map((registro) => ({ ...registro })),
  orders: orders.map((registro) => ({ ...registro })),
  reviews: reviews.map((registro) => ({ ...registro })),
  users: users.map((registro) => ({ ...registro })),
  reports: reports.map((registro) => ({ ...registro })),
};

// Sustituye el contenido en sitio para no romper las importaciones ya hechas.
const rellenar = (destino, origen) => destino.splice(0, destino.length, ...origen.map((registro) => ({ ...registro })));

export const restaurarDemo = () => {
  Object.assign(adminMetrics, DEMO.adminMetrics);
  Object.keys(DEMO.salesTrends).forEach((clave) => { salesTrends[clave] = DEMO.salesTrends[clave].map((punto) => [...punto]); });
  rellenar(sales, DEMO.sales);
  rellenar(orders, DEMO.orders);
  rellenar(reviews, DEMO.reviews);
  rellenar(users, DEMO.users);
  rellenar(reports, DEMO.reports);
  inventario.splice(0, inventario.length);
  panelEstado.fuente = 'demo';
};
