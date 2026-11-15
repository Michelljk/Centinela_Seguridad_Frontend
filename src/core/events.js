import { products } from './data.js';
import { state, validViews } from './state.js';
import { showToast } from './utils.js';
import { setView, render } from './router.js';
import { downloadInvoicePdf } from '../views/cart.js';
import { downloadCsv } from '../views/admin.js';
import './shop-events.js';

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
  const adminTab = event.target.closest('[data-admin-tab]');
  if (adminTab) { state.adminTab = adminTab.dataset.adminTab; state.openMenu = null; render(); return; }
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === 'toggle-menu') { state.openMenu = state.openMenu === actionEl.dataset.menu ? null : actionEl.dataset.menu; render(); return; }
  if (action === 'edit-product') { state.openMenu = null; state.adminTab = state.view === 'admin' ? 'products' : state.adminTab; setView('edit-product', { selected: products.find(p => p.id === Number(actionEl.dataset.id)) || products[0] }); return; }
  if (action === 'view-product') { state.openMenu = null; setView('detail', { selected: products.find(p => p.id === Number(actionEl.dataset.id)) || products[0] }); return; }
  if (action === 'export-csv') { downloadCsv(); return; }
  if (action === 'review-report') { setView('report-review'); return; }
  if (action === 'resolve-report') { state.adminTab = 'reports'; setView('admin'); showToast('Reporte marcado para seguimiento'); return; }
  if (action === 'save-edit') { setView(state.adminTab === 'products' ? 'admin' : 'seller'); showToast('Producto actualizado correctamente'); return; }
  if (action === 'add' || action === 'add-detail') { const p = action === 'add' ? products.find(x => x.id === Number(actionEl.dataset.id)) : state.selected; if (p && !state.cart.some(x => x.id === p.id)) { state.cart.push(p); state.qty[p.id] = 1; } showToast(`${p.name} se agregó al carrito`); render(); return; }
  if (action === 'remove') { state.cart = state.cart.filter(p => p.id !== Number(actionEl.dataset.id)); render(); return; }
  if (action === 'cart-plus' || action === 'cart-minus') { const id = Number(actionEl.dataset.id); state.qty[id] = Math.max(1, (state.qty[id] || 1) + (action === 'cart-plus' ? 1 : -1)); render(); return; }
  if (action === 'qty-plus' || action === 'qty-minus') { showToast('Cantidad actualizada'); return; }
  if (action === 'login') { showToast('Sesión iniciada correctamente'); setTimeout(() => setView('catalog'), 450); return; }
  if (action === 'reset-password') { showToast('Contraseña actualizada correctamente'); setTimeout(() => setView('login'), 700); return; }
  if (action === 'new-product') { state.modal = 'product'; render(); return; }
  if (action === 'close-modal') { state.modal = null; render(); return; }
  if (action === 'save-product') { state.modal = null; render(); showToast('Publicación guardada. Lista para conectarse con el backend.'); return; }
  if (action === 'download-pdf') { downloadInvoicePdf(); showToast('Factura PDF descargada'); return; }
  if (action === 'print-invoice') {
    const previousTitle = document.title;
    document.title = 'Factura-TechMarket-TM-2026-00842';
    window.setTimeout(() => { window.print(); document.title = previousTitle; }, 80);
    return;
  }
  if (action === 'toast') { const label = actionEl.textContent.trim(); state.openMenu = null; render(); showToast(label ? `${label} seleccionado` : 'Listo.'); return; }
  if (action === 'search') { setView('catalog'); setTimeout(() => document.querySelector('#catalog-search')?.focus(), 100); }
});

window.addEventListener('hashchange', () => { const next = window.location.hash.replace('#/', '') || 'home'; if (validViews.includes(next) && next !== state.view) setView(next); });