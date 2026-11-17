import { products } from './data.js';
export const state = {
  view: 'home', selected: products[0], category: 'Todos', search: '', sort: 'recommended', cart: [], qty: {}, invoice: null, invoiceHistory: [], catalogSynced: false, modal: null,
  
  reportId: null,
  profile: {
    storeName: 'Nexo Digital',
    email: 'ventas@nexodigital.mx',
    phone: '55 5555 0182',
    location: 'Ciudad de México',
    bio: 'Tienda especializada en tecnología y accesorios para crear, jugar y trabajar.',
  },
  dashboard: {
    tab: 'users', 
    role: null, 
    range: 'week', 
    detail: null, 
    menu: null, 
    imagePreview: null, 
  },
};
export const validViews = ['home', 'login', 'register', 'forgot-password', 'catalog', 'detail', 'edit-product', 'cart', 'invoice', 'invoices', 'seller', 'admin', 'report-review', 'profile'];
const initialHashView = window.location.hash.replace('#/', '').split('?')[0];
if (validViews.includes(initialHashView)) state.view = initialHashView;
