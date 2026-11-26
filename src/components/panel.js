import { icons } from '../core/data.js';
import { escapeHtml, count } from '../core/utils.js';
import { panelEstado } from '../core/dashboard-data.js';
// Piezas visuales que comparten el panel de vendedor y el de administración.
export const kpiCard = ({ id, label, icon, value, hint, tone = 'blue' }) =>
  `<button type="button" class="stat-card stat-card-button" data-detail="${id}" aria-label="Ver desglose de ${escapeHtml(label)}">
    <span class="stat-top"><span>${escapeHtml(label)}</span><span class="stat-icon tone-${tone}">${icon}</span></span>
    <span class="stat-value">${escapeHtml(value)}</span>
    <span class="stat-hint hint-${tone}">${escapeHtml(hint)}</span>
    <span class="stat-cta">Ver desglose ${icons.arrow}</span>
  </button>`;
export const panel = ({ title, subtitle, action, content, className = '' }) =>
  `<section class="panel panel-pad ${className}">
    <div class="panel-title">
      <div><h3>${escapeHtml(title)}</h3>${subtitle ? `<span class="panel-subtitle">${escapeHtml(subtitle)}</span>` : ''}</div>
      ${action ? `<div class="panel-actions">${action}</div>` : ''}
    </div>
    ${content}
  </section>`;
export const dataTable = ({ columns, rows, className = 'dashboard-table' }) =>
  `<div class="table-wrap">
    <table class="data-table ${className}">
      <thead><tr>${columns.map((column) => `<th>${escapeHtml(column)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((cells) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </div>`;
export const productCell = (product, subtitle) =>
  `<div class="mini-product">
    <div class="mini-thumb"><img src="${product.image}" alt="" loading="lazy" /></div>
    <div><strong>${escapeHtml(product.name)}</strong><span>${escapeHtml(subtitle ?? product.category)}</span></div>
  </div>`;
export const userCell = (user) =>
  `<div class="mini-product">
    <span class="avatar">${escapeHtml(user.name.slice(0, 1).toUpperCase())}</span>
    <div><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(user.email)}</span></div>
  </div>`;
export const statusBadge = (status, tone) =>
  `<span class="status ${tone}">${escapeHtml(status)}</span>`;
export const actionMenu = ({ id, open, items }) =>
  `<div class="menu-anchor">
    <button class="icon-button table-action" data-action="toggle-menu" data-menu="${id}" aria-label="Más acciones">${icons.more}</button>
    ${open ? `<div class="action-menu">${items.map((item) =>
      `<button class="${item.danger ? 'danger-action' : ''}" data-action="${item.action}" ${item.id ? `data-id="${item.id}"` : ''}>${escapeHtml(item.label)}</button>`,
    ).join('')}</div>` : ''}
  </div>`;
export const verticalBars = (entries, activeIndex) =>
  `<div class="bar-chart" role="img" aria-label="Tendencia del periodo">
    ${entries.map(([label, value], index) =>
      `<div class="bar-col"><div class="bar ${index === activeIndex ? 'highlight' : ''}" style="height:${value}%"></div><span>${escapeHtml(label)}</span></div>`,
    ).join('')}
  </div>`;
export const horizontalBars = (items, tone = '') => {
  const max = Math.max(...items.map((item) => item.value), 1);
  return `<div class="favorite-bars ${tone}">
    ${items.map((item) =>
      `<div class="favorite-row"><span>${escapeHtml(item.label)}</span><div><i style="width:${Math.round((item.value / max) * 100)}%"></i></div><b>${escapeHtml(item.note ?? `${item.value} u.`)}</b></div>`,
    ).join('')}
  </div>`;
};
export const summaryStrip = (items) =>
  `<div class="detail-summary">${items.map(([label, value]) =>
    `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`,
  ).join('')}</div>`;
export const recordsNote = (shown, total) =>
  `<p class="detail-note">${total > shown ? `Mostrando ${count(shown)} de ${count(total)} registros del periodo.` : `Mostrando los últimos ${count(shown)} registros.`}</p>`;

// Muestra de dónde salieron los números del panel: sirve para distinguir en una
// captura de pruebas los datos reales de PostgreSQL de la maqueta local.
export const fuenteNota = () => {
  const { fuente, cargando, error, ultimo } = panelEstado;
  if (cargando) return '<p class="muted data-source">Consultando el servidor…</p>';
  if (fuente === 'api') return `<p class="muted data-source">Datos del servidor · actualizado ${ultimo}</p>`;
  return `<p class="muted data-source warn">Datos de demostración · ${error ? escapeHtml(error) : 'API sin conexión'}</p>`;
};
