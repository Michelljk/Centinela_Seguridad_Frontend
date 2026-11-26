import { modal } from '../components/modal.js';
import { dataTable, productCell, statusBadge, summaryStrip } from '../components/panel.js';
import { rankingGrid } from '../components/rankingPanel.js';
import { money, escapeHtml, ratingStars } from '../core/utils.js';
import { salesSummary, sellerSales, ordersView, reviewsView, productsView } from '../core/dashboard-selectors.js';
import '../styles/dashboard.css';
const revenueDetail = (sellerName) => {
  const records = sellerSales(sellerName);
  const { total, units, average } = salesSummary(records);
  return `${summaryStrip([['Total del periodo', money(total)], ['Unidades', units], ['Ticket promedio', money(average)]])}
    ${rankingGrid({
      records,
      catalog: productsView(sellerName),
      worstNote: 'Revisar precio y stock',
      emptyWorst: 'Todos tus productos vendieron en el periodo.',
    })}
    ${dataTable({
      columns: ['Pedido', 'Cliente', 'Producto', 'Enviar a', 'Precio', 'Cant.', 'Importe'],
      className: 'admin-table',
      rows: records.map((sale) => [
        `<strong>${escapeHtml(sale.id)}</strong>`,
        escapeHtml(sale.buyer),
        productCell(sale.product, sale.product.category),
        // Columna de envío: la dirección congelada en el pedido y su medio de pago.
        `<div class="destino-cell">${sale.address ? escapeHtml(sale.address) : 'Sin dirección'}${sale.payment ? `<small>${escapeHtml(sale.payment)}${sale.paymentState ? ` · ${escapeHtml(sale.paymentState)}` : ''}</small>` : ''}</div>`,
        money(sale.unitPrice),
        String(sale.units),
        money(sale.amount),
      ]),
    })}`;
};
const ordersDetail = () => {
  const records = ordersView();
  return `${summaryStrip([['Pedidos', records.length], ['Entregados', records.filter((r) => r.status === 'Entregado').length], ['Por enviar', records.filter((r) => r.status !== 'Entregado').length]])}
    ${dataTable({
      columns: ['Pedido', 'Comprador', 'Producto', 'Destino', 'Cantidad', 'Fecha', 'Estado'],
      className: 'admin-table',
      rows: records.map((order) => [
        `<strong>${escapeHtml(order.id)}</strong>`,
        escapeHtml(order.buyer),
        productCell(order.product, order.product.category),
        // Columna de envío: la dirección congelada en el pedido y su medio de pago.
        `<div class="destino-cell">${order.address ? escapeHtml(order.address) : 'Sin dirección'}${order.payment ? `<small>${escapeHtml(order.payment)}${order.paymentState ? ` · ${escapeHtml(order.paymentState)}` : ''}</small>` : ''}</div>`,
        String(order.units),
        escapeHtml(order.date),
        statusBadge(order.status, order.tone),
      ]),
    })}`;
};
const productsDetail = (sellerName) =>
  dataTable({
    columns: ['Producto', 'Categoría', 'Precio', 'Stock', 'Valor inventario'],
    className: 'admin-table',
    rows: productsView(sellerName).map((product) => [
      productCell(product),
      escapeHtml(product.category),
      money(product.price),
      String(product.stock),
      money(product.price * product.stock),
    ]),
  });
const reviewsDetail = () => {
  const records = reviewsView();
  const average = (records.reduce((sum, review) => sum + review.rating, 0) / (records.length || 1)).toFixed(1);
  return `<div class="review-score"><strong>${average}</strong><span>${ratingStars(average)}</span><small>${records.length} reseñas verificadas</small></div>
    <div class="review-list">${records.map((review) => `
      <article class="review-entry">
        <div class="row between"><strong class="stars">${ratingStars(review.rating)}</strong><time class="muted">${escapeHtml(review.date)}</time></div>
        <p>${escapeHtml(review.comment)}</p>
        <small class="muted">${escapeHtml(review.author)} · ${escapeHtml(review.product?.name ?? 'Producto')}</small>
      </article>`).join('')}
    </div>`;
};
const builders = { revenue: revenueDetail, orders: ordersDetail, products: productsDetail, reviews: reviewsDetail };
const titles = { revenue: 'Desglose de ventas', orders: 'Pedidos realizados', products: 'Catálogo activo', reviews: 'Calificaciones y reseñas' };
const descriptions = {
  revenue: 'Ventas por pedido, producto e importe.',
  orders: 'Estado de entrega de cada pedido recibido.',
  products: 'Publicaciones activas con stock y precio.',
  reviews: 'Opiniones y calificaciones de compradores.',
};
export function sellerDetailModal(state) {
  const key = state.dashboard.detail;
  if (!builders[key]) return '';
  return modal({
    eyebrow: 'Panel de vendedor',
    title: titles[key],
    description: descriptions[key],
    content: builders[key](state.profile.storeName),
    actions: '<button class="btn btn-primary" data-action="close-modal">Cerrar</button>',
  });
}
