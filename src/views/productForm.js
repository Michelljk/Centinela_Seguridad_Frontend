import { icons, categories, img } from '../core/data.js';
import { users } from '../core/dashboard-data.js';
import { idCategoria } from '../core/catalog-api.js';
import { state } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { isAdminRole, dashboardBackView } from '../core/roles.js';
import { modal } from '../components/modal.js';
import '../styles/dashboard.css';
const imageField = (preview, hint, id, removable = false) =>
  `<div class="field image-field">
    <label for="${id}">Fotografía del producto</label>
    <div class="image-upload">
      <span class="image-preview">
        <img data-preview-image src="${preview ?? ''}" alt="Vista previa de la imagen" ${preview ? '' : 'hidden'} />
        <span data-preview-placeholder ${preview ? 'hidden' : ''}>${icons.image}</span>
      </span>
      <div class="image-upload-copy">
        <label class="file-button" for="${id}">
          <input id="${id}" type="file" accept="image/png,image/jpeg,image/webp" data-image-input />
          <span class="btn btn-outline btn-small">Elegir imagen</span>
        </label>
        <span class="file-state" data-file-state>Ningún archivo seleccionado</span>
        <small class="muted">${escapeHtml(hint)}</small>
        ${removable ? `<button type="button" class="link-arrow danger" data-action="remove-image" ${preview ? '' : 'hidden'}>Quitar imagen</button>` : ''}
      </div>
    </div>
  </div>`;
// La API pide categoryId: se oculta en un campo junto al selector de nombres.
const categorySelect = (selected) => {
  const opciones = categories.length ? categories : ['Tecnología'];
  const actual = opciones.includes(selected) ? selected : opciones[0];
  return `<select name="category" data-category-select>${opciones.map((category) => `<option ${category === actual ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('')}</select>
    <input type="hidden" name="categoryId" value="${idCategoria(actual) ?? ''}" />`;
};
// El administrador debe indicar de qué tienda es la publicación.
const sellerSelect = () => {
  const vendedores = users.filter((user) => (user.rawRole ?? '') === 'vendedor' || user.role === 'Vendedor');
  if (!vendedores.length) {
    return '<input name="seller" value="" placeholder="Sin cuentas de vendedor en la base de datos" disabled />';
  }
  return `<select name="sellerId">${vendedores.map((v) => `<option value="${v.id}">${escapeHtml(v.tienda ?? v.name)}</option>`).join('')}</select>`;
};
const field = (id, label, control) =>
  `<div class="field"><label for="${id}">${label}</label>${control}</div>`;
export function productFormModal() {
  if (state.modal?.type !== 'product') return '';
  return modal({
    eyebrow: isAdminRole() ? 'Administración' : 'Panel de vendedor',
    title: 'Nuevo producto',
    description: 'Completa los datos de la publicación e incluye su imagen.',
    actions: '',
    content: `<form data-product-form="create" class="product-form">
      <div class="form-grid">
        ${field('product-name', 'Nombre', '<input id="product-name" name="name" placeholder="Ej. ASUS Zenbook 14" required />')}
        ${field('product-category', 'Categoría', categorySelect(categories[0]))}
        ${field('product-price', 'Precio', '<input id="product-price" name="price" type="number" min="0" step="1" placeholder="24999" required />')}
        ${field('product-stock', 'Stock inicial', '<input id="product-stock" name="stock" type="number" min="0" step="1" placeholder="10" required />')}
      </div>
      ${isAdminRole() ? field('product-seller', 'Tienda vendedora', sellerSelect()) : ''}
      ${field('product-description', 'Descripción', '<textarea id="product-description" name="description" rows="3" placeholder="Características principales"></textarea>')}
      ${imageField(state.dashboard.imagePreview, 'PNG, JPG o WebP de hasta 5 MB. También puedes arrastrar la imagen.', 'create-image', true)}
      <div class="modal-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">Cancelar</button>
        <button class="btn btn-primary" type="submit">Guardar publicación ${icons.arrow}</button>
      </div>
    </form>`,
  });
}
export function editProductView() {
  const product = state.selected ?? { name: '', category: categories[0], price: 0, stock: 0, description: '', seller: '' };
  const preview = state.dashboard.imagePreview ?? product.image;
  const backView = dashboardBackView();
  return `<div class="page page-tight">
    <button class="link-arrow back-link" data-action="go-back" data-fallback="${backView}">${icons.back} Volver</button>
    <div class="form-page-head">
      <span class="eyebrow">${isAdminRole() ? 'Administración de productos' : 'Catálogo del vendedor'}</span>
      <h1>Editar producto.</h1>
      <p class="subhead">Actualiza la información de <strong>${escapeHtml(product.name)}</strong>.</p>
    </div>
    <section class="panel panel-pad form-card">
      <form data-product-form="edit" class="product-form">
        <div class="form-grid">
          ${field('edit-name', 'Nombre', `<input id="edit-name" name="name" value="${escapeHtml(product.name)}" required />`)}
          ${field('edit-category', 'Categoría', categorySelect(product.category))}
          ${field('edit-price', 'Precio', `<input id="edit-price" name="price" type="number" min="0" value="${product.price}" required />`)}
          ${field('edit-stock', 'Stock', `<input id="edit-stock" name="stock" type="number" min="0" value="${product.stock}" required />`)}
        </div>
        ${field('edit-seller', 'Vendedor', `<input id="edit-seller" name="seller" value="${escapeHtml(product.seller)}" disabled title="La API no permite cambiar la tienda de una publicación ya creada" />`)}
        ${field('edit-description', 'Descripción', `<textarea id="edit-description" name="description" rows="5">${escapeHtml(product.description)}</textarea>`)}
        ${imageField(preview, 'Elige una imagen o arrástrala para reemplazar la actual.', 'edit-image')}
        <div class="form-actions">
          <button type="button" class="btn btn-outline" data-action="go-back" data-fallback="${backView}">Cancelar</button>
          <button class="btn btn-primary" type="submit">Guardar cambios</button>
        </div>
      </form>
    </section>
  </div>`;
}
