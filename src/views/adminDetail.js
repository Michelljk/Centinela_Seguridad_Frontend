import { modal } from '../components/modal.js';
import { dataTable, productCell, userCell, statusBadge, summaryStrip, recordsNote } from '../components/panel.js';
import { money, escapeHtml, count } from '../core/utils.js';
import { adminMetrics, users, reports, statusClass } from '../core/dashboard-data.js';
import { products } from '../core/data.js';
import { ordersView } from '../core/dashboard-selectors.js';
import '../styles/dashboard.css';
const revenueDetail = () => {
  const records = ordersView();
  return `${summaryStrip([['Ingresos del periodo', money(adminMetrics.revenue)], ['Variación', `+${adminMetrics.revenueChange}%`], ['Pedidos registrados', records.length]])}
    ${dataTable({
      columns: ['Pedido', 'Comprador', 'Producto', 'Importe', 'Estado'],
      className: 'admin-table',
      rows: records.map((order) => [
        `<strong>${escapeHtml(order.id)}</strong>`,
        escapeHtml(order.buyer),
        productCell(order.product, order.product.category),
        money(order.amount),
        statusBadge(order.status, order.tone),
      ]),
    })}
    ${recordsNote(records.length)}`;
};
const usersDetail = () =>
  `${summaryStrip([['Registrados', count(adminMetrics.users)], ['Nuevos esta semana', count(adminMetrics.newUsers)], ['Vendedores', users.filter((user) => user.role === 'Vendedor').length]])}
    ${dataTable({
      columns: ['Usuario', 'Rol', 'Registro', 'Estado'],
      className: 'admin-table',
      rows: users.map((user) => [
        userCell(user),
        `<span class="role-chip compact">${escapeHtml(user.role)}</span>`,
        escapeHtml(user.registered),
        statusBadge(user.status, statusClass(user.status)),
      ]),
    })}
    ${recordsNote(users.length, adminMetrics.users)}`;
const publicationsDetail = () =>
  `${summaryStrip([['Publicaciones', count(adminMetrics.publications)], ['Activas', count(adminMetrics.activePublications)], ['Retiradas', count(adminMetrics.publications - adminMetrics.activePublications)]])}
    ${dataTable({
      columns: ['Producto', 'Vendedor', 'Precio', 'Stock', 'Estado'],
      className: 'admin-table',
      rows: products.map((product) => [
        productCell(product),
        escapeHtml(product.seller),
        money(product.price),
        String(product.stock),
        statusBadge('Publicado', 'green'),
      ]),
    })}
    ${recordsNote(products.length, adminMetrics.publications)}`;
const reportsDetail = () =>
  `${summaryStrip([['Abiertos', adminMetrics.openReports], ['En revisión', reports.filter((report) => report.status === 'En revisión').length], ['Resueltos', reports.filter((report) => report.status === 'Resuelto').length]])}
    ${dataTable({
      columns: ['Elemento', 'Motivo', 'Reportado por', 'Fecha', 'Estado', 'Acción'],
      className: 'admin-table',
      rows: reports.map((report) => [
        `<strong>${escapeHtml(report.subject)}</strong>`,
        escapeHtml(report.reason),
        escapeHtml(report.reporter),
        escapeHtml(report.date),
        statusBadge(report.status, statusClass(report.status)),
        `<button class="btn btn-outline btn-small" data-action="review-report" data-id="${report.id}">Revisar</button>`,
      ]),
    })}
    ${recordsNote(reports.length)}`;
const builders = { revenue: revenueDetail, users: usersDetail, publications: publicationsDetail, reports: reportsDetail };
const titles = { revenue: 'Desglose de ingresos', users: 'Usuarios registrados', publications: 'Publicaciones del marketplace', reports: 'Reportes abiertos' };
const descriptions = {
  revenue: 'Ingresos del periodo por tienda, pedido y producto.',
  users: 'Cuentas registradas con su rol, fecha y estado.',
  publications: 'Productos publicados en el marketplace con vendedor y precio.',
  reports: 'Incidencias abiertas, motivo y responsable de cada reporte.',
};
export function adminDetailModal(state) {
  const key = state.dashboard.detail;
  if (!builders[key]) return '';
  return modal({
    eyebrow: 'Panel de administración',
    title: titles[key],
    description: descriptions[key],
    content: builders[key](),
    actions: '<button class="btn btn-primary" data-action="close-modal">Cerrar</button>',
  });
}
