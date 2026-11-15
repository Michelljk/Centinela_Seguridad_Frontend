import { products } from './data.js';
import { state } from './state.js';
import { shopRequest } from './shop-api.js';
import { setView, render } from './router.js';
import { showToast } from './utils.js';
import { downloadInvoicePdf } from '../views/cart.js';

async function refreshProducts() {
  try {
    const data = await shopRequest('/products');
    const currentIds = new Set(data.products.map(p => p.id));
    for (const p of products) {
      const updated = data.products.find(row => row.id === p.id);
      if (updated) { p.price = Number(updated.price); p.stock = updated.stock; }
      else { p.stock = 0; }
    }
    state.cart = state.cart.filter(p => currentIds.has(p.id) && p.stock > 0);
    render();
  } catch {
    // El catálogo visual está incluido en el frontend; al comprar se valida contra la BD.
  }
}

function setBusy(button, busy) {
  button.disabled = busy;
  button.setAttribute('aria-busy', String(busy));
  if (busy) { button.dataset.originalLabel = button.innerHTML; button.textContent = 'Procesando pedido...'; }
  else if (button.dataset.originalLabel) button.innerHTML = button.dataset.originalLabel;
}

// Listener de captura para que las acciones nuevas no choquen con eventos del frontend original.
document.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (!['checkout-order', 'list-invoices', 'view-invoice', 'download-pdf', 'print-invoice'].includes(action)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (action === 'download-pdf') {
    if (!state.invoice) return showToast('Primero selecciona una factura.');
    downloadInvoicePdf();
    return;
  }
  if (action === 'print-invoice') {
    if (!state.invoice) return showToast('Primero selecciona una factura.');
    const original = document.title;
    document.title = `Factura-${state.invoice.number}`;
    window.print();
    document.title = original;
    return;
  }
  if (target.disabled) return;
  target.disabled = true;
  try {
    if (action === 'checkout-order') {
      if (state.cart.length === 0) throw new Error('Tu carrito está vacío.');
      setBusy(target, true);
      const payload = state.cart.map(p => ({ productId: p.id, quantity: state.qty[p.id] || 1 }));
      const response = await shopRequest('/orders', { method: 'POST', body: JSON.stringify({ items: payload }) });
      // El pedido ya está CONFIRMADO desde el 201. No permitir que otro clic lo duplique.
      state.cart = [];
      state.qty = {};
      let invoice = response.invoice;
      if (!invoice && response.invoiceId) {
        try { invoice = (await shopRequest(`/invoices/${response.invoiceId}`)).invoice; }
        catch { /* pedido ya guardado: se consultará desde historial */ }
      }
      await refreshProducts();
      if (!invoice) {
        try { state.invoices = (await shopRequest('/invoices')).invoices; } catch { state.invoices = []; }
        setView('invoices'); showToast('Pedido registrado. Puedes consultar su factura en el historial.');
      } else { state.invoice = invoice; setView('invoice'); showToast('Pedido registrado y factura generada.'); }
    } else if (action === 'list-invoices') {
      const response = await shopRequest('/invoices');
      state.invoices = response.invoices;
      setView('invoices');
    } else if (action === 'view-invoice') {
      const { invoice } = await shopRequest(`/invoices/${encodeURIComponent(target.dataset.id)}`);
      state.invoice = invoice;
      setView('invoice');
    }
  } catch (error) {
    if (error.status === 401) { setView('login'); showToast('Inicia sesión como comprador antes de comprar.'); }
    else showToast(error.message);
  } finally {
    if (target.isConnected) { setBusy(target, false); target.disabled = false; }
  }
}, true);

refreshProducts();
