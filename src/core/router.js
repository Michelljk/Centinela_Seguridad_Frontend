import { state } from './state.js';
import { header, footer } from '../components/layout.js';
import { homeView } from '../views/home.js';
import { catalogView } from '../views/catalog.js';
import { detailView } from '../views/detail.js';
import { authView, forgotPasswordView } from '../views/auth.js';
import { cartView, invoiceView, invoicesView } from '../views/cart.js';
import { sellerView, editProductView, productModal } from '../views/seller.js';
import { adminView, reportReviewView } from '../views/admin.js';

export function setView(view, data = {}) {
  state.view = view;
  Object.assign(state, data);
  window.history.replaceState({}, '', `#/${view}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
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
    case 'cart': return cartView();
    case 'invoice': return invoiceView();
    case 'invoices': return invoicesView();
    case 'seller': return sellerView();
    case 'admin': return adminView();
    default: return homeView();
  }
}

export function render() {
  document.querySelector('#app').innerHTML = `<div class="app-shell">${header()}<main>${renderView()}</main>${footer()}<div class="toast" id="toast">Listo.</div>${productModal()}</div>`;
  bindDynamicInputs();
}

function bindDynamicInputs() {
  const search = document.querySelector('#catalog-search');
  search?.addEventListener('input', (event) => { state.search = event.target.value; render(); const input = document.querySelector('#catalog-search'); input?.focus(); input?.setSelectionRange(state.search.length, state.search.length); });
  document.querySelector('#catalog-sort')?.addEventListener('change', (event) => { state.sort = event.target.value; render(); });
  document.querySelector('#seller-range')?.addEventListener('change', (event) => { state.salesRange = event.target.value; render(); });
}