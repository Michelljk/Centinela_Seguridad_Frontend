import { state, validViews } from './state.js';
import { header, footer } from '../components/layout.js';
import { homeView } from '../views/home.js';
import { catalogView } from '../views/catalog.js';
import { detailView } from '../views/detail.js';
import { authView, forgotPasswordView } from '../views/auth.js';
import { cartView, invoiceView, invoicesView } from '../views/cart.js';
import { sellerView } from '../views/seller.js';
import { adminView } from '../views/admin.js';
import { editProductView, productFormModal } from '../views/productForm.js';
import { sellerDetailModal } from '../views/sellerDetail.js';
import { adminDetailModal } from '../views/adminDetail.js';
import { userModal } from '../views/userModal.js';
import { reportReviewView } from '../views/reportReview.js';
import { profileView } from '../views/profile.js';
import { showToast } from './utils.js';
import { session } from './session.js';
import { listInvoices } from './shop-api.js';
import { puedeAbrirPanel, mensajeSinAcceso, requiereSesion, mensajeInvitado } from './roles.js';
import { sincronizarPaneles, puedeGestionar, cargarResenasProducto } from './dashboard-api.js';
const overlays = { product: productFormModal, user: () => userModal(state) };
// Diálogo de los paneles: formulario de producto, ficha de usuario o desglose de una KPI.
function dashboardOverlay() {
  if (state.modal) return overlays[state.modal.type]?.() ?? '';
  if (state.dashboard.detail) return state.view === 'admin' ? adminDetailModal(state) : sellerDetailModal(state);
  return '';
}
// Vistas que necesitan datos del backend recién traídos.
const VISTAS_CON_DATOS = ['seller', 'admin', 'report-review', 'profile', 'edit-product'];

export function setView(view, data = {}) {
  // Un invitado que intenta avanzar (carrito, perfil, paneles) se dirige al acceso
  // y se recuerda a qué quería ir, para devolverlo ahí después de iniciar sesión.
  if (!session.user && requiereSesion(view)) {
    state.pendiente = view;
    showToast(mensajeInvitado(view));
    return setView('login');
  }
  // "Mis facturas" siempre se lee del servidor: al entrar, al recargar o al volver.
  if (view === 'invoices' && session.token) {
    listInvoices()
      .then((datos) => {
        state.invoiceHistory = datos.invoices || [];
        if (state.view === 'invoices') render();
      })
      .catch((error) => showToast(error.message));
  }
  if (!puedeAbrirPanel(view)) {
    showToast(mensajeSinAcceso(view));
    view = 'home';
    data = {};
  }
  state.view = view;
  // El panel en uso define el rol de las vistas derivadas (editar producto, perfil, reporte).
  if (view === 'seller' || view === 'admin') state.dashboard.role = view;
  Object.assign(state, data);
  window.history.replaceState({}, '', `#/${view}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
  // Los paneles se rellenan con datos de PostgreSQL al abrirlos (y al cambiar de panel).
  if (VISTAS_CON_DATOS.includes(view) && puedeGestionar()) sincronizarPaneles();
  // Las reseñas de la ficha vienen de la API: se piden en cuanto se abre el producto.
  if (view === 'detail' && state.selected?.id) {
    const id = Number(state.selected.id);
    cargarResenasProducto(id)
      .then(() => { if (state.view === 'detail' && Number(state.selected?.id) === id) render(); })
      .catch(() => {});
  }
}
const routeKeys = ['view', 'selected', 'category', 'search', 'sort', 'reportId'];
const backStack = [];
const snapshot = () => routeKeys.reduce((accumulated, key) => ({ ...accumulated, [key]: state[key] }), {});
export function navigate(view, changes = {}) {
  if (!validViews.includes(view)) return;
  backStack.push(snapshot());
  setView(view, changes);
}
export function goBack(fallback = 'home') {
  while (backStack.length) {
    const previous = backStack.pop();
    if (validViews.includes(previous.view) && previous.view !== state.view) {
      setView(previous.view, previous);
      return;
    }
  }
  navigate(fallback);
}
function renderView() {
  switch (state.view) {
    case 'login': return authView(false);
    case 'register': return authView(true);
    case 'forgot-password': return forgotPasswordView();
    case 'catalog': return catalogView();
    case 'detail': return detailView();
    case 'edit-product': return editProductView();
    case 'report-review': return reportReviewView();
    case 'profile': return profileView();
    case 'cart': return cartView();
    case 'invoice': return invoiceView();
    case 'invoices': return invoicesView();
    case 'seller': return sellerView();
    case 'admin': return adminView();
    default: return homeView();
  }
}
export function render() {
  document.querySelector('#app').innerHTML = `<div class="app-shell">${header()}<main>${renderView()}</main>${footer()}${dashboardOverlay()}</div>`;
  document.body.classList.toggle('locked', Boolean(state.modal) || Boolean(state.dashboard.detail));
  bindDynamicInputs();
}
function bindDynamicInputs() {
  const search = document.querySelector('#catalog-search');
  search?.addEventListener('input', (event) => { state.search = event.target.value; render(); const input = document.querySelector('#catalog-search'); input?.focus(); input?.setSelectionRange(state.search.length, state.search.length); });
  document.querySelector('#catalog-sort')?.addEventListener('change', (event) => { state.sort = event.target.value; render(); });
  document.querySelector('#seller-range')?.addEventListener('change', (event) => {
    state.dashboard.range = event.target.value;
    render();
    // Las KPIs dependen del periodo: se vuelven a pedir al backend.
    if (puedeGestionar()) sincronizarPaneles({ forzar: true });
  });
}
