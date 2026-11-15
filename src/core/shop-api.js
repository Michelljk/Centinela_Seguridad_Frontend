import { apiRequest } from './api.js';

export const createOrder = (items) => apiRequest('/orders', {
  method: 'POST', authenticated: true,
  body: { items: items.map(({ id, quantity }) => ({ productId: id, quantity })) },
});

export const listInvoices = () => apiRequest('/invoices', { authenticated: true });
export const fetchInvoice = (id) => apiRequest(`/invoices/${encodeURIComponent(id)}`, { authenticated: true });
