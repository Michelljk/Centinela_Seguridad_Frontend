
import '../styles.css';
import './core/events.js';
import './core/auth-events.js';
import './core/shop-events.js';
import './core/dashboard-events.js';
import './core/review-events.js';
import './core/perfil-events.js';

import { render } from './core/router.js';
import { synchronizeCatalog, sincronizarCategorias } from './core/catalog-api.js';
import { sincronizarPaneles, puedeGestionar } from './core/dashboard-api.js';
import { state } from './core/state.js';
import { session } from './core/session.js';
import { listInvoices } from './core/shop-api.js';
import { cargarLibreta } from './core/perfil-api.js';

render();
sincronizarCategorias();
synchronizeCatalog();
// Si la pestaña se reabre sobre un panel, se rellena en cuanto hay sesión leída.
if (['seller', 'admin', 'profile', 'report-review'].includes(state.view) && puedeGestionar()) sincronizarPaneles();
// Direcciones y métodos de pago de la cuenta, para el perfil y el carrito.
if (session.token) cargarLibreta();

// Recuperar el historial al actualizar la página
// si el comprador estaba en "Mis facturas".
if (state.view === 'invoices' && session.token) {
  listInvoices()
    .then((data) => {
      state.invoiceHistory = data.invoices || [];

      if (state.view === 'invoices') {
        render();
      }
    })
    .catch((error) => {
      console.error('No se pudo cargar el historial:', error);
    });
}
