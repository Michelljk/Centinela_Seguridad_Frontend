import { modal } from '../components/modal.js';
import { summaryStrip, productCell, statusBadge, dataTable } from '../components/panel.js';
import { escapeHtml, money, initials } from '../core/utils.js';
import { users } from '../core/dashboard-data.js';
import { sellerProducts } from '../core/dashboard-selectors.js';
import { ordersView } from '../core/dashboard-selectors.js';
import '../styles/dashboard.css';
const roleOptions = ['Comprador', 'Vendedor', 'Administrador'];
const activity = (user) => {
  const purchases = ordersView().filter((order) => order.buyer === user.name);
  const listings = sellerProducts(user.tienda ?? user.name);
  const spent = purchases.reduce((sum, order) => sum + order.amount, 0);
  return { purchases, listings, spent };
};
const profileCard = (user) =>
  `<div class="user-profile">
    <span class="profile-avatar large">${escapeHtml(initials(user.name))}</span>
    <div>
      <strong>${escapeHtml(user.name)}</strong>
      <span>${escapeHtml(user.email)}</span>
      <div class="row gap-12">
        <span class="role-chip compact">${escapeHtml(user.role)}</span>
        ${statusBadge(user.status, user.status === 'Activo' ? 'green' : user.status === 'Pendiente' ? 'orange' : 'red')}
      </div>
    </div>
  </div>`;
const userContent = (user, editing) => {
  const { purchases, listings, spent } = activity(user);
  return `${profileCard(user)}
    ${summaryStrip([
      ['Registro', user.registered],
      ['Compras', `${user.compras ?? purchases.length}`],
      ['Gastado', money(spent)],
      ['Publicaciones', `${user.publicaciones ?? listings.length}`],
    ])}
    ${user.bloqueadoHasta ? `<p class="muted warn">Cuenta bloqueada por intentos fallidos hasta ${escapeHtml(new Date(user.bloqueadoHasta).toLocaleString('es-MX'))}. <button class="link-arrow" data-action="unlock-user" data-id="${user.id}">Desbloquear</button></p>` : ''}
    ${editing ? `<form data-user-form="role" class="user-role-form">
      <div class="field">
        <label for="user-role">Rol del usuario</label>
        <select id="user-role" name="role">
          ${roleOptions.map((role) => `<option ${role === user.role ? 'selected' : ''}>${role}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="user-status">Estado de la cuenta</label>
        <select id="user-status" name="status">
          ${['Activo', 'Pendiente', 'Inactivo'].map((status) => `<option ${status === user.status ? 'selected' : ''}>${status}</option>`).join('')}
        </select>
        <small class="muted">Los cambios se guardan en PostgreSQL: "Inactivo" suspende la cuenta y cierra sus sesiones.</small>
      </div>
      <button class="btn btn-primary" type="submit">Guardar cambios</button>
    </form>` : ''}
    ${listings.length
      ? `<h3 class="user-section-title">Publicaciones</h3>
        ${dataTable({ columns: ['Producto', 'Precio', 'Stock'], rows: listings.map((product) => [productCell(product), money(product.price), String(product.stock)]) })}`
      : '<p class="muted">Este usuario no tiene publicaciones en el catálogo.</p>'}
    ${purchases.length
      ? `<h3 class="user-section-title">Compras recientes</h3>
        ${dataTable({
          columns: ['Pedido', 'Producto', 'Importe', 'Estado'],
          rows: purchases.slice(0, 5).map((order) => [
            `<strong>${escapeHtml(order.id)}</strong>`,
            productCell(order.product, order.product.category),
            money(order.amount),
            statusBadge(order.status, order.tone),
          ]),
        })}`
      : ''}`;
};
export function userModal(state) {
  if (state.modal?.type !== 'user') return '';
  const user = users.find((item) => item.id === state.modal.userId);
  if (!user) return '';
  const editing = state.modal.editing;
  return modal({
    eyebrow: 'Cuenta de usuario',
    title: user.name,
    description: editing ? 'Ajusta el rol y el estado de la cuenta.' : 'Perfil, actividad y estado de la cuenta.',
    actions: editing
      ? `<button class="btn btn-outline" data-action="view-user" data-id="${user.id}">Ver sin editar</button>`
      : `<button class="btn btn-primary" data-action="edit-user" data-id="${user.id}">Editar rol y estado</button>`,
    content: userContent(user, editing),
  });
}
