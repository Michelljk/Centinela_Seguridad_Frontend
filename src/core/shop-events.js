import { state } from './state.js';
import { session } from './session.js';
import { createOrder, listInvoices, fetchInvoice } from './shop-api.js';
import { synchronizeCatalog } from './catalog-api.js';
import { setView } from './router.js';
import { showToast } from './utils.js';
import { cargarLibreta, prepararSeleccion, direccionPorId, metodoPorId } from './perfil-api.js';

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
    // Faltantes típicos de una cuenta nueva: se resuelve antes de llegar al servidor.
    await cargarLibreta().catch(() => {});
    prepararSeleccion();
    if (!state.seleccion.direccionId) { showToast('Guarda tu dirección de envío para poder recibir el pedido.'); setView('profile'); return; }
    if (!state.seleccion.metodoPagoId) { showToast('Agrega y confirma un método de pago en tu perfil.'); setView('profile'); return; }
    const extras = {
      direccionId: state.seleccion.direccionId,
      metodoPagoId: state.seleccion.metodoPagoId,
    };
    if (state.seleccion.nota) extras.nota = state.seleccion.nota;
    buying = true;
    button.disabled = true;
    const oldLabel = button.textContent;
    button.textContent = 'Confirmando pedido...';
    try {
      const result = await createOrder(items, extras);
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
      if (state.view === 'invoice') {
        const direccion = direccionPorId(extras.direccionId);
        const metodo = metodoPorId(extras.metodoPagoId);
        showToast(`Pedido registrado. ${direccion ? `Se enviará a ${direccion.alias}. ` : ''}${metodo ? `Pago con ${metodo.detalle}.` : ''}`);
      }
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

// radios del bloque "Entrega y pago": guardan la elección sin recargar la vista.
document.addEventListener('change', (event) => {
  const control = event.target.closest('[data-seleccion]');
  if (!control) return;
  const clave = control.dataset.seleccion;
  state.seleccion[clave] = clave === 'nota' ? control.value : Number(control.value);
  document.querySelectorAll('.checkout-option').forEach((opcion) => {
    const radio = opcion.querySelector('input');
    opcion.classList.toggle('is-selected', Boolean(radio?.checked));
  });
});
