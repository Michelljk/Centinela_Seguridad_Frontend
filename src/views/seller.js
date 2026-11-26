import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { money, escapeHtml } from '../core/utils.js';
import { kpiCard, panel, dataTable, productCell, statusBadge, actionMenu, verticalBars, fuenteNota } from '../components/panel.js';
import { rankingPanel } from '../components/rankingPanel.js';
import { salesTrends, trendOptions } from '../core/dashboard-data.js';
import { ordersView, reviewsView, salesSummary, sellerProducts, sellerSales } from '../core/dashboard-selectors.js';
import { nombreTienda } from '../core/roles.js';
import { session } from '../core/session.js';
import '../styles/dashboard.css';
import '../styles/seller.css';
// La KPI de ingresos cambia de nombre según el periodo seleccionado.
const ETIQUETAS_RANGO = {
  day: 'Ventas de hoy',
  week: 'Ventas de la semana',
  month: 'Ventas del mes',
  quarter: 'Ventas del trimestre',
  year: 'Ventas del año',
};
const cardGrid = (sellerName, range = 'month') => {
  const active = sellerProducts(sellerName);
  const { total } = salesSummary(sellerSales(sellerName));
  const records = ordersView();
  const rating = (reviewsView().reduce((sum, review) => sum + review.rating, 0) / (reviewsView().length || 1)).toFixed(1);
  const lowStock = active.filter((product) => product.stock < 6).length;
  return `<div class="stats-grid">
    ${kpiCard({ id: 'revenue', label: ETIQUETAS_RANGO[range] ?? 'Ventas del periodo', icon: icons.chart, value: money(total), hint: 'Desglose por pedido y producto' })}
    ${kpiCard({ id: 'orders', label: 'Pedidos', icon: icons.package, value: String(records.length), hint: `${records.filter((order) => order.status !== 'Entregado').length} por enviar`, tone: 'teal' })}
    ${kpiCard({ id: 'products', label: 'Productos activos', icon: icons.tag, value: String(active.length), hint: `${lowStock} con stock bajo`, tone: 'blue' })}
    ${kpiCard({ id: 'reviews', label: 'Calificación', icon: icons.star, value: `${rating}/5`, hint: `${reviewsView().length} reseñas`, tone: 'gold' })}
  </div>`;
};
const performancePanel = (range) => {
  const entries = salesTrends[range] ?? salesTrends.week;
  const select = `<select class="sort-select" id="seller-range" aria-label="Periodo de ventas">
    ${trendOptions.map(({ value, label }) => `<option value="${value}" ${range === value ? 'selected' : ''}>${label}</option>`).join('')}
  </select>`;
  return panel({
    title: 'Rendimiento de ventas',
    subtitle: 'Ingresos por día del periodo',
    action: select,
    content: verticalBars(entries, entries.length - 1),
  });
};
const recentSalesPanel = (sellerName) => {
  const rows = sellerSales(sellerName).slice(0, 4).map((sale) => [
    productCell(sale.product, `#${sale.id}`),
    // Destino y medio de pago: lo que el vendedor ocupa para enviar.
    `<div class="destino-cell">${sale.address ? escapeHtml(sale.address) : 'Sin dirección'}${sale.payment ? `<small>${escapeHtml(sale.payment)}${sale.paymentState ? ` · ${escapeHtml(sale.paymentState)}` : ''}</small>` : ''}</div>`,
    statusBadge(sale.status, sale.tone),
    money(sale.amount),
  ]);
  const content = rows.length
    ? dataTable({ columns: ['Producto', 'Enviar a', 'Estado', 'Total'], rows })
    : '<p class="muted">Aún no hay ventas registradas.</p>';
  return panel({ title: 'Ventas recientes', action: '<button class="link-arrow" data-detail="revenue">Ver todo</button>', className: 'panel-scroll', content });
};
const catalogPanel = (sellerName, openMenu) => {
  const rows = sellerProducts(sellerName).map((product) => {
    // Estado real de la publicación: pausada, agotada, con stock bajo o activa.
    const pausado = product.status === 'pausado';
    const agotado = product.status === 'agotado' || (!pausado && Number(product.stock) === 0);
    const bajo = !pausado && !agotado && Number(product.stock) < 6;
    const etiqueta = pausado ? 'Pausado' : agotado ? 'Agotado' : bajo ? 'Stock bajo' : 'Activo';
    const tono = pausado ? 'gray' : agotado ? 'red' : bajo ? 'orange' : 'green';
    return [
      productCell(product),
      String(product.stock),
      money(product.price),
      statusBadge(etiqueta, tono),
      actionMenu({
        id: `seller-${product.id}`,
        open: openMenu === `seller-${product.id}`,
        items: [
          { label: 'Editar producto', action: 'edit-product', id: product.id },
          { label: 'Ver publicación', action: 'view-product', id: product.id },
          pausado
            ? { label: 'Publicar de nuevo', action: 'toggle-product', id: product.id }
            : { label: 'Pausar publicación', action: 'toggle-product', id: product.id },
          { label: 'Eliminar producto', action: 'delete-product', id: product.id, danger: true },
        ],
      }),
    ];
  });
  return panel({
    title: 'Mis productos',
    action: '<button class="link-arrow" data-action="new-product">Gestionar catálogo</button>',
    className: 'panel-scroll catalog-panel',
    content: dataTable({ columns: ['Producto', 'Stock', 'Precio', 'Estado', ''], rows }),
  });
};
export function sellerView() {
  const sellerName = nombreTienda();
  return `<div class="page dashboard-page">
    <div class="dashboard-title">
      <div>
        <h1><button class="heading-link" data-navigate="profile">Hola, ${escapeHtml(sellerName)}.</button></h1>
        <p class="page-description">Resumen de tu tienda.</p>
      </div>
      <div class="row gap-12 dashboard-actions">
        <span class="role-chip">${icons.tag} Panel de vendedor</span>
        <button class="btn btn-primary" data-action="new-product">${icons.plus}<span>Nuevo producto</span></button>
      </div>
    </div>
    ${fuenteNota()}
    ${session.user?.estado === 'pendiente' ? `<div class="notice-band">
      <strong>Tu tienda está pendiente de aprobación.</strong>
      <span>Puedes cargar tu catálogo ahora; la administración lo publica desde el panel de usuarios.</span>
      <button class="btn btn-outline btn-small" data-navigate="profile">Completar mis datos</button>
    </div>` : ''}
    ${cardGrid(sellerName, state.dashboard.range)}
    <div class="dashboard-grid">
      ${performancePanel(state.dashboard.range)}
      ${recentSalesPanel(sellerName)}
    </div>
    ${rankingPanel({
      records: sellerSales(sellerName),
      catalog: sellerProducts(sellerName),
      action: '<button class="link-arrow" data-detail="revenue">Ver desglose completo</button>',
      emptyWorst: 'Todos tus productos vendieron en el periodo.',
    })}
    ${catalogPanel(sellerName, state.dashboard.menu)}
  </div>`;
}
