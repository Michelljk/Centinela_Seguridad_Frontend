import { products } from './data.js';

export const state = { view: 'home', selected: products[0], category: 'Todos', search: '', sort: 'recommended', cart: [], qty: {}, invoice: null, invoiceHistory: [], catalogSynced: false, modal: null, adminTab: 'users', openMenu: null, salesRange: '7' };

export const validViews = ['home', 'login', 'register', 'forgot-password', 'catalog', 'detail', 'edit-product', 'cart', 'invoice', 'invoices', 'seller', 'admin', 'report-review'];

const initialHashView = window.location.hash.replace('#/', '').split('?')[0];
if (validViews.includes(initialHashView)) state.view = initialHashView;