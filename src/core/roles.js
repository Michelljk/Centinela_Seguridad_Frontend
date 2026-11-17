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
