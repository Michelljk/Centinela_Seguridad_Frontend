import { apiRequest } from './api.js';

// El destino y el medio de pago se envían por id: el servidor los verifica contra
// la libreta de la propia sesión y guarda una instantánea en el pedido.
export const createOrder = (items, extras = {}) => apiRequest('/orders', {
  method: 'POST', authenticated: true,
  body: {
    items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
    ...extras,
  },
});

export const listInvoices = () => apiRequest('/invoices', { authenticated: true });
export const fetchInvoice = (id) => apiRequest(`/invoices/${encodeURIComponent(id)}`, { authenticated: true });
