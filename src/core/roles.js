import { session } from './session.js';
import { state } from './state.js';
export const roles = { buyer: 'Comprador', seller: 'Vendedor', admin: 'Administrador' };
// El backend oficial devuelve el rol en español; se aceptan también los alias en inglés.
const aliases = {
  comprador: roles.buyer, buyer: roles.buyer, cliente: roles.buyer, user: roles.buyer,
  vendedor: roles.seller, seller: roles.seller,
  administrador: roles.admin, admin: roles.admin,
};
export const normalizeRole = (role) => aliases[String(role || '').trim().toLowerCase()] ?? null;
// Sin sesión activa (API apagada o revisión de diseño) el rol se deduce del panel en uso,
// que se conserva al abrir vistas derivadas como editar producto o revisar un reporte.
export const currentRole = () => normalizeRole(session.user?.role) ?? state.dashboard.role;
export const isAdminRole = () => currentRole() === roles.admin;
// Vista a la que conviene regresar desde una pantalla derivada del panel.
export const dashboardBackView = () => (isAdminRole() ? 'admin' : 'seller');
// Las publicaciones se agrupan por el nombre de la tienda, no por el nombre de la cuenta.
export const nombreTienda = () => session.user?.tienda || session.user?.name || state.profile.storeName;
export const esVendedorRol = () => currentRole() === roles.seller;

// Vistas reservadas a ciertos roles. Sin sesión no hay restricciones: el equipo
// puede seguir revisando el diseño de los paneles con la maqueta apagada.
const RESTRICCIONES = {
  admin: [roles.admin],
  'report-review': [roles.admin],
  seller: [roles.seller, roles.admin],
  'edit-product': [roles.seller, roles.admin],
};

// "Mi perfil" es para TODAS las cuentas iniciadas: el comprador lo necesita para
// registrar su dirección de envío y su método de pago; el vendedor, sus datos de tienda.
const PRIVADAS = ['cart', 'invoice', 'invoices', 'profile', 'seller', 'admin', 'edit-product', 'report-review'];

// Vistas que exigen sesión. Sin ella el invitado se queda en home/catálogo/detalle
// y, si intenta avanzar, se le dirige al acceso.
export const requiereSesion = (view) => PRIVADAS.includes(view);

// Aviso para quien intenta entrar sin sesión.
export const mensajeInvitado = (view) => (
  ['cart', 'invoice', 'invoices'].includes(view)
    ? 'Para comprar o ver tus facturas necesitas una cuenta. Inicia sesión o regístrate.'
    : 'Esa sección es privada. Inicia sesión con una cuenta autorizada.'
);

// Vista que el visitante intentaba abrir: se retoma tras iniciar sesión.
export const destinoTrasAcceso = () => {
  const pendiente = state.pendiente;
  state.pendiente = null;
  if (!pendiente) return null;
  return puedeAbrirPanel(pendiente) ? pendiente : null;
};

export const puedeAbrirPanel = (view) => {
  const rol = normalizeRole(session.user?.role);
  if (!rol) return true;
  const permitidos = RESTRICCIONES[view];
  return !permitidos || permitidos.includes(rol);
};

export const mensajeSinAcceso = (view) => (view === 'seller'
  ? 'El panel de vendedor pertenece a las cuentas de vendedor o administración.'
  : 'Esa sección pertenece a la cuenta de administración.');
