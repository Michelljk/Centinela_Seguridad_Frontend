import { products } from './data.js';

export const state = { view: 'home', selected: products[0], category: 'Todos', search: '', sort: 'recommended', cart: [products[1], products[2]], qty: { 2: 1, 3: 2 }, modal: null, adminTab: 'users', openMenu: null, salesRange: '7' };

export const validViews = ['home', 'login', 'register', 'forgot-password', 'catalog', 'detail', 'edit-product', 'cart', 'invoice', 'seller', 'admin', 'report-review'];

const initialHashView = window.location.hash.replace('#/', '');
if (validViews.includes(initialHashView)) state.view = initialHashView;