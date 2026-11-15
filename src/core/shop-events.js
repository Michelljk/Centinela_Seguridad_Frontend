import { state } from './state.js';
import { session } from './session.js';
import { createOrder, listInvoices, fetchInvoice } from './shop-api.js';
import { synchronizeCatalog } from './catalog-api.js';
import { setView } from './router.js';
import { showToast } from './utils.js';

let buying = false;

// Captura los eventos de compra antes de los botones de navegación genéricos.
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (!['checkout', 'invoice-list', 'invoice-open'].includes(action)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (!session.token) { setView('login'); showToast('Inicia sesión para comprar o ver facturas.'); return; }
  if (action === 'checkout') {
    if (buying) return;
    if (!state.catalogSynced) { showToast('Catálogo sin conexión a PostgreSQL. Verifica la API.'); return; }
    const items = state.cart.map(p => ({ id: p.id, quantity: state.qty[p.id] || 1 }));
    if (!items.length) return;
    buying = true;
    button.disabled = true;
    const oldLabel = button.textContent;
    button.textContent = 'Confirmando pedido...';
    try {
      const result = await createOrder(items);
      state.cart = [];
      state.qty = {};
      if (result.invoice) {
        state.invoice = result.invoice;
        setView('invoice');
      } else if (result.invoiceId) {
        // El backend confirma el COMMIT aunque no haya podido leer la factura.
        try {
          state.invoice = (await fetchInvoice(result.invoiceId)).invoice;
          setView('invoice');
        } catch {
          state.invoiceHistory = (await listInvoices()).invoices || [];
          setView('invoices');
          showToast(`Pedido ${result.invoiceId} confirmado. Revisa el historial.`);
        }
      } else {
        state.invoiceHistory = (await listInvoices()).invoices || [];
        setView('invoices');
      }
      if (state.view === 'invoice') showToast('Pedido registrado correctamente. No se efectuó ningún pago real.');
      synchronizeCatalog();
    } catch (err) {
      showToast(err.message);
      // No repetimos la operación automáticamente: podría haberse confirmado la transacción.
    } finally {
      buying = false;
      if (button.isConnected) { button.disabled = false; button.textContent = oldLabel; }
    }
  } else if (action === 'invoice-list') {
    try {
      state.invoiceHistory = (await listInvoices()).invoices || [];
      setView('invoices');
    } catch (err) { showToast(err.message); }
  } else if (action === 'invoice-open') {
    try {
      state.invoice = (await fetchInvoice(button.dataset.id)).invoice;
      setView('invoice');
    } catch (err) { showToast(err.message); }
  }
}, true);
