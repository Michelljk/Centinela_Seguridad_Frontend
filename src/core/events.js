import { products } from './data.js';
import { session } from './session.js';
import { state, validViews } from './state.js';
import { showToast } from './utils.js';
import { setView, render } from './router.js';
import { downloadInvoicePdf } from '../views/cart.js';
// Los paneles de vendedor y administración se manejan en dashboard-events.js.
document.addEventListener('click', (event) => {
  const viewEl = event.target.closest('[data-view]');
  if (viewEl) {
    const view = viewEl.dataset.view;
    if (view === 'detail') setView('detail', { selected: products.find(p => p.id === Number(viewEl.dataset.id)) || products[0] });
    else setView(view);
    return;
  }
  const categoryEl = event.target.closest('[data-category]');
  if (categoryEl) { state.category = categoryEl.dataset.category; state.view = 'catalog'; render(); return; }
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === 'add' || action === 'add-detail') { if (!session.token) { setView('login'); showToast('Inicia sesión para usar tu carrito.'); return; } const p = action === 'add' ? products.find(x => x.id === Number(actionEl.dataset.id)) : state.selected; if (p && !state.cart.some(x => x.id === p.id)) { state.cart.push(p); state.qty[p.id] = 1; } showToast(`${p.name} se agregó al carrito`); render(); return; }
  if (action === 'remove') { state.cart = state.cart.filter(p => p.id !== Number(actionEl.dataset.id)); render(); return; }
  if (action === 'cart-plus' || action === 'cart-minus') { const id = Number(actionEl.dataset.id); state.qty[id] = Math.max(1, (state.qty[id] || 1) + (action === 'cart-plus' ? 1 : -1)); render(); return; }
  if (action === 'qty-plus' || action === 'qty-minus') { showToast('Cantidad actualizada'); return; }
  if (action === 'download-pdf') { if (!state.invoice) { showToast('No hay factura seleccionada'); return; } downloadInvoicePdf(); showToast('Factura PDF descargada'); return; }
  if (action === 'print-invoice') {
    const previousTitle = document.title;
    document.title = `Factura-TechMarket-${state.invoice?.number || 'sin-factura'}`;
    window.setTimeout(() => { window.print(); document.title = previousTitle; }, 80);
    return;
  }
  if (action === 'search') { setView('catalog'); setTimeout(() => document.querySelector('#catalog-search')?.focus(), 100); }
});
// El hash puede cambiar por el historial del navegador o por un enlace directo.
// Se enruta por setView para conservar las guardas de rol y la carga de datos.
window.addEventListener('hashchange', () => {
  const next = window.location.hash.replace('#/', '').split('?')[0] || 'home';
  if (validViews.includes(next) && next !== state.view) setView(next);
});
