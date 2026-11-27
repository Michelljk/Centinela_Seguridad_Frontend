import { products } from './data.js';
export const state = {
  view: 'home', selected: products[0], category: 'Todos', search: '', sort: 'recommended', cart: [], qty: {}, invoice: null, invoiceHistory: [], catalogSynced: false, modal: null,
  
  reportId: null,
  pendiente: null,
  direcciones: [],
  metodos: [],
  seleccion: { direccionId: null, metodoPagoId: null, nota: '' },
  cargandoCheckout: false,
  perfilDireccion: null,
  perfilConfirmar: null,
  perfilMetodoTipo: 'tarjeta',
  panel: {
    online: false, kpis: null, metricas: null, vendedorId: null, rango: 'month',
    suspendidos: 0, pedidosPendientes: 0, resenasProducto: {},
  },
  profile: {
    storeName: 'Nexo Digital',
    email: 'vendedor@correo.com',
    phone: '503 7172 7374',
    location: 'San Salvador',
    bio: 'Tienda especializada en tecnología y accesorios para crear, jugar y trabajar.',
  },
  dashboard: {
    tab: 'users', 
    role: null, 
    range: 'month', 
    detail: null, 
    menu: null, 
    imagePreview: null, 
  },
};
export const validViews = ['home', 'login', 'register', 'forgot-password', 'catalog', 'detail', 'edit-product', 'cart', 'invoice', 'invoices', 'seller', 'admin', 'report-review', 'profile'];
const initialHashView = window.location.hash.replace('#/', '').split('?')[0];
if (validViews.includes(initialHashView)) state.view = initialHashView;
