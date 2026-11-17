import { state } from '../core/state.js';
import { icons, products } from '../core/data.js';
  import { money, escapeHtml, compactMoney, count } from '../core/utils.js';
import { kpiCard, panel, dataTable, productCell, userCell, statusBadge, actionMenu } from '../components/panel.js';
import { rankingPanel } from '../components/rankingPanel.js';
import { adminMetrics, users, reports, statusClass } from '../core/dashboard-data.js';
import { allSales } from '../core/dashboard-selectors.js';
import '../styles/dashboard.css';
import '../styles/admin.css';
const tabs = [
  { key: 'users', label: 'Usuarios', title: 'Usuarios', subtitle: 'Gestiona accesos y roles del sistema' },
  { key: 'products', label: 'Productos', title: 'Productos', subtitle: 'Revisa publicaciones y vendedores' },
  { key: 'sales', label: 'Ventas', title: 'Ventas', subtitle: 'Consulta pedidos y estados de entrega' },
  { key: 'reports', label: 'Reportes', title: 'Reportes', subtitle: 'Atiende incidencias del marketplace' },
];
const cardGrid = () => `<div class="stats-grid">
  ${kpiCard({ id: 'revenue', label: 'Ingresos totales', icon: icons.money, value: compactMoney(adminMetrics.revenue), hint: `↑ ${adminMetrics.revenueChange}% este mes`, tone: 'teal' })}
  ${kpiCard({ id: 'users', label: 'Usuarios registrados', icon: icons.user, value: count(adminMetrics.users), hint: `↑ ${count(adminMetrics.newUsers)} esta semana` })}
  ${kpiCard({ id: 'publications', label: 'Publicaciones', icon: icons.package, value: count(adminMetrics.publications), hint: `${count(adminMetrics.activePublications)} activas`, tone: 'blue' })}
  ${kpiCard({ id: 'reports', label: 'Reportes abiertos', icon: icons.alert, value: String(adminMetrics.openReports), hint: 'Requieren revisión', tone: 'orange' })}
</div>`;
const usersRows = (openMenu) =>
  users.map((user) => [
    userCell(user),
    `<span class="role-chip compact">${escapeHtml(user.role)}</span>`,
    escapeHtml(user.registered),
    statusBadge(user.status, statusClass(user.status)),
    actionMenu({
      id: `user-${user.id}`,
      open: openMenu === `user-${user.id}`,
      items: [
        { label: 'Ver perfil', action: 'view-user', id: user.id },
        { label: 'Cambiar rol', action: 'change-role', id: user.id },
        { label: user.status === 'Inactivo' ? 'Reactivar usuario' : 'Desactivar usuario', action: 'deactivate-user', id: user.id, danger: user.status !== 'Inactivo' },
      ],
    }),
  ]);
const productsRows = (openMenu) =>
  products.map((product) => [
    productCell(product),
    escapeHtml(product.seller),
    money(product.price),
    statusBadge('Publicado', 'green'),
    actionMenu({
      id: `admin-product-${product.id}`,
      open: openMenu === `admin-product-${product.id}`,
      items: [
        { label: 'Editar producto', action: 'edit-product', id: product.id },
        { label: 'Ver publicación', action: 'view-product', id: product.id },
        { label: 'Retirar publicación', action: 'unpublish-product', id: product.id, danger: true },
      ],
    }),
  ]);
const salesRows = () =>
  allSales().slice(0, 5).map((sale) => [
    `<strong>${escapeHtml(sale.id)}</strong>`,
    escapeHtml(sale.buyer),
    productCell(sale.product, sale.product.category),
    money(sale.amount),
    statusBadge(sale.status, sale.tone),
  ]);
const reportsRows = () =>
  reports.map((report) => [
    `<strong>${escapeHtml(report.subject)}</strong>`,
    escapeHtml(report.reason),
    escapeHtml(report.reporter),
    statusBadge(report.status, statusClass(report.status)),
    `<button class="btn btn-outline btn-small" data-action="review-report" data-id="${report.id}">Revisar</button>`,
  ]);
const tabContent = {
  users: () => dataTable({ columns: ['Usuario', 'Rol', 'Registro', 'Estado', 'Acciones'], rows: usersRows(state.dashboard.menu), className: 'admin-table' }),
  products: () => dataTable({ columns: ['Producto', 'Vendedor', 'Precio', 'Estado', 'Acciones'], rows: productsRows(state.dashboard.menu), className: 'admin-table' }),
  sales: () => dataTable({ columns: ['Pedido', 'Comprador', 'Producto', 'Total', 'Estado'], rows: salesRows(), className: 'admin-table' }),
  reports: () => dataTable({ columns: ['Elemento', 'Motivo', 'Reportado por', 'Estado', 'Acciones'], rows: reportsRows(), className: 'admin-table' }),
};
export function adminView() {
  const current = tabs.find((tab) => tab.key === state.dashboard.tab) ?? tabs[0];
  return `<div class="page dashboard-page">
    <div class="dashboard-title">
      <div>
        <h1><button class="heading-link" data-navigate="profile">Panel de administración.</button></h1>
        <p class="page-description">Actividad del marketplace.</p>
      </div>
      <span class="role-chip">${icons.shield} Administrador</span>
    </div>
    ${cardGrid()}
    ${panel({
      title: current.title,
      subtitle: current.subtitle,
      className: 'admin-panel',
      action: `<button class="btn btn-primary btn-small" data-action="new-product">${icons.plus}<span>Nuevo producto</span></button>
        <button class="btn btn-outline btn-small" data-action="export-csv">${icons.download}<span>Exportar CSV</span></button>`,
      content: `<div class="admin-tabs">${tabs.map((tab) => `<button class="admin-tab ${current.key === tab.key ? 'active' : ''}" data-tab="${tab.key}">${tab.label}</button>`).join('')}</div>${tabContent[current.key]()}`,
    })}
    ${rankingPanel({
      title: 'Productos más y menos vendidos del marketplace',
      records: allSales(),
      catalog: products,
      worstNote: 'Revisar visibilidad y precio',
    })}
  </div>`;
}
