
import '../styles.css';
import './core/events.js';
import './core/auth-events.js';
import './core/shop-events.js';
import './core/dashboard-events.js';

import { render } from './core/router.js';
import { synchronizeCatalog } from './core/catalog-api.js';
import { state } from './core/state.js';
import { session } from './core/session.js';
import { listInvoices } from './core/shop-api.js';

render();
synchronizeCatalog();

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


