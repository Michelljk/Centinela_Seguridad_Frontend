import { icons, products } from '../core/data.js';
import { state } from '../core/state.js';
import { money, showToast } from '../core/utils.js';
import '../styles/admin.css';

export function adminUsersTable() {
  const users = [['Alex García', 'Comprador', 'Hoy, 10:42', 'Activo'], ['Nexo Digital', 'Vendedor', 'Ayer, 18:20', 'Activo'], ['María López', 'Vendedor', '08 nov, 12:04', 'Pendiente'], ['Carlos Ruiz', 'Comprador', '07 nov, 09:15', 'Activo']];
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Usuario</th><th>Rol</th><th>Registro</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${users.map((u, i) => `<tr><td><div class="mini-product"><span class="avatar">${u[0].slice(0, 1)}</span><div><strong>${u[0]}</strong><span>${u[0].toLowerCase().replace(' ', '_')}@correo.com</span></div></div></td><td><span class="role-chip" style="font-size:10px;padding:5px 8px">${u[1]}</span></td><td>${u[2]}</td><td><span class="status ${u[3] === 'Pendiente' ? 'orange' : 'green'}">${u[3]}</span></td><td><div class="menu-anchor"><button class="icon-button table-action" data-action="toggle-menu" data-menu="user-${i}" aria-label="Acciones de ${u[0]}">${icons.more}</button>${state.openMenu === `user-${i}` ? `<div class="action-menu"><button data-action="toast">Ver perfil</button><button data-action="toast">Cambiar rol</button><button class="danger-action" data-action="toast">Desactivar usuario</button></div>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
}

export function adminProductsTable() {
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Producto</th><th>Vendedor</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${products.map((p, i) => `<tr><td><div class="mini-product"><div class="mini-thumb"><img src="${p.image}" alt="" /></div><div><strong>${p.name}</strong><span>${p.category}</span></div></div></td><td>${p.seller}</td><td>${money(p.price)}</td><td><span class="status green">Publicado</span></td><td><div class="menu-anchor"><button class="icon-button table-action" data-action="toggle-menu" data-menu="admin-product-${i}" aria-label="Acciones de ${p.name}">${icons.more}</button>${state.openMenu === `admin-product-${i}` ? `<div class="action-menu"><button data-action="edit-product" data-id="${p.id}">Editar producto</button><button data-action="view-product" data-id="${p.id}">Ver publicación</button><button class="danger-action" data-action="toast">Retirar publicación</button></div>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
}

export function adminSalesTable() {
  const sales = [['TM-2026-00842', 'Alex García', 'Sony WH-1000XM5', '$6,999', 'Completada'], ['TM-2026-00841', 'Carlos Ruiz', 'MacBook Air M3', '$24,999', 'En camino'], ['TM-2026-00840', 'María López', 'LG UltraGear 27”', '$8,299', 'Pendiente']];
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Pedido</th><th>Comprador</th><th>Producto</th><th>Total</th><th>Estado</th></tr></thead><tbody>${sales.map(sale => `<tr><td><strong>${sale[0]}</strong></td><td>${sale[1]}</td><td>${sale[2]}</td><td>${sale[3]}</td><td><span class="status ${sale[4] === 'Completada' ? 'green' : 'orange'}">${sale[4]}</span></td></tr>`).join('')}</tbody></table></div>`;
}

export function adminReportsTable() {
  const reports = [['Publicación #1248', 'Imagen no coincide', 'Nexo Digital', 'Abierto'], ['Usuario #0842', 'Actividad inusual', 'Sistema', 'En revisión'], ['Publicación #1170', 'Producto duplicado', 'María López', 'Resuelto']];
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Elemento</th><th>Motivo</th><th>Reportado por</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${reports.map((r, i) => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td><td><span class="status ${r[3] === 'Resuelto' ? 'green' : 'orange'}">${r[3]}</span></td><td><button class="btn btn-outline btn-small" data-action="review-report">Revisar</button></td></tr>`).join('')}</tbody></table></div>`;
}

export function adminView() {
  const tabs = { users: ['Usuarios', 'Gestiona accesos y roles del sistema', adminUsersTable()], products: ['Productos', 'Revisa publicaciones y vendedores', adminProductsTable()], sales: ['Ventas', 'Consulta pedidos y estados de entrega', adminSalesTable()], reports: ['Reportes', 'Atiende incidencias del marketplace', adminReportsTable()] };
  const [title, subtitle, content] = tabs[state.adminTab] || tabs.users;
  return `<div class="page"><div class="dashboard-title"><div><span class="eyebrow">Control del marketplace</span><h1>Panel de administración.</h1><p style="margin:0">Supervisa la actividad y mantén la tienda en orden.</p></div><span class="role-chip">${icons.shield} Administrador</span></div><div class="stats-grid"><div class="stat-card"><div class="stat-top"><span>Ingresos totales</span><span class="stat-icon">$</span></div><div class="stat-value">$284.6k</div><span class="stat-trend">↑ 24.8% este mes</span></div><div class="stat-card"><div class="stat-top"><span>Usuarios registrados</span><span class="stat-icon">${icons.user}</span></div><div class="stat-value">3,842</div><span class="stat-trend">↑ 148 esta semana</span></div><div class="stat-card"><div class="stat-top"><span>Publicaciones</span><span class="stat-icon">${icons.package}</span></div><div class="stat-value">1,268</div><span class="stat-trend">1,102 activas</span></div><div class="stat-card"><div class="stat-top"><span>Reportes abiertos</span><span class="stat-icon" style="background:#fff3e8;color:#bb7124">!</span></div><div class="stat-value">12</div><span style="color:#bb7124;font-size:11px;font-weight:700">Requieren revisión</span></div></div><section class="panel panel-pad admin-panel" style="margin-top:20px"><div class="admin-tabs">${[['users', 'Usuarios'], ['products', 'Productos'], ['sales', 'Ventas'], ['reports', 'Reportes']].map(([key, label]) => `<button class="admin-tab ${state.adminTab === key ? 'active' : ''}" data-admin-tab="${key}">${label}</button>`).join('')}</div><div class="panel-title"><div><h3>${title}</h3><span class="muted" style="font-size:11px">${subtitle}</span></div><button class="btn btn-outline btn-small" data-action="export-csv">${state.adminTab === 'reports' ? 'Exportar reporte CSV' : 'Exportar CSV'}</button></div>${content}</section></div>`;
}

export function reportReviewView() {
  return `<div class="page"><button class="link-arrow" data-view="admin" style="margin-bottom:25px">← Volver al panel</button><div class="form-page-head"><span class="eyebrow">Moderación del marketplace</span><h1>Revisar reporte.</h1><p>Analiza la incidencia y registra una resolución para mantener la tienda en orden.</p></div><section class="panel panel-pad review-card"><div class="review-summary"><span class="status orange">Abierto</span><h3>Publicación #1248</h3><p><strong>Motivo:</strong> La imagen del producto no coincide con la descripción.</p><p><strong>Reportado por:</strong> Nexo Digital</p></div><div class="field"><label>Resolución</label><select><option>Marcar como resuelto</option><option>Solicitar corrección al vendedor</option><option>Escalar a revisión legal</option></select></div><div class="field"><label>Notas del administrador</label><textarea rows="5" placeholder="Escribe la decisión y las observaciones..."></textarea></div><div class="edit-product-actions"><button class="btn btn-outline" data-view="admin">Cancelar</button><button class="btn btn-primary" data-action="resolve-report">Guardar resolución</button></div></section></div>`;
}

export function downloadCsv() {
  const rowsByTab = {
    users: [['Usuario', 'Rol', 'Registro', 'Estado'], ['Alex García', 'Comprador', 'Hoy, 10:42', 'Activo'], ['Nexo Digital', 'Vendedor', 'Ayer, 18:20', 'Activo'], ['María López', 'Vendedor', '08 nov, 12:04', 'Pendiente']],
    products: [['Producto', 'Vendedor', 'Precio', 'Estado'], ...products.map(p => [p.name, p.seller, p.price, 'Publicado'])],
    sales: [['Pedido', 'Comprador', 'Producto', 'Total', 'Estado'], ['TM-2026-00842', 'Alex García', 'Sony WH-1000XM5', 6999, 'Completada'], ['TM-2026-00841', 'Carlos Ruiz', 'MacBook Air M3', 24999, 'En camino']],
    reports: [['Elemento', 'Motivo', 'Reportado por', 'Estado'], ['Publicación #1248', 'Imagen no coincide', 'Nexo Digital', 'Abierto'], ['Usuario #0842', 'Actividad inusual', 'Sistema', 'En revisión']]
  };
  const rows = rowsByTab[state.adminTab] || rowsByTab.users;
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `techmarket-${state.adminTab}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  window.setTimeout(() => { URL.revokeObjectURL(url); anchor.remove(); }, 100);
  showToast('Archivo CSV descargado');
}