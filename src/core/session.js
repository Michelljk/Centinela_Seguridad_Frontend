import { apiRequest } from './api.js';

// Token Bearer del backend oficial. sessionStorage evita persistirlo tras cerrar la pestaña.
// Para despliegue público convendría adoptar cookies HttpOnly, sujetas a cambio en el backend.
const TOKEN_KEY = 'centinela_bearer';
export const session = { user: null, token: sessionStorage.getItem(TOKEN_KEY), loaded: false };

import { state } from './state.js';
import { limpiarDatosPanel } from './dashboard-api.js';

// Copia los datos de la cuenta al perfil que muestran los paneles.
export function aplicarPerfilSesion() {
  const usuario = session.user;
  if (!usuario) return;
  state.profile = {
    ...state.profile,
    storeName: usuario.tienda || usuario.name || state.profile.storeName,
    email: usuario.email ?? state.profile.email,
    phone: usuario.telefono ?? state.profile.phone,
    location: usuario.ubicacion ?? state.profile.location,
    bio: usuario.descripcionTienda ?? state.profile.bio,
  };
}

const aUsuario = (u) => ({
  id: u.id,
  name: u.nombre,
  email: u.correo,
  role: u.rol,
  estado: u.estado ?? null,
  tienda: u.tienda ?? null,
  telefono: u.telefono ?? '',
  ubicacion: u.ubicacion ?? '',
  descripcionTienda: u.descripcionTienda ?? '',
});

export function setSession(data) {
  if (!data?.token || !data?.usuario) throw new Error('Respuesta de autenticación inválida.');
  session.token = data.token;
  sessionStorage.setItem(TOKEN_KEY, session.token);
  session.user = aUsuario(data.usuario);
  session.loaded = true;
  aplicarPerfilSesion();
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  session.token = null;
  session.user = null;
  session.loaded = true;
  // Al salir se descargan los datos privados de la pantalla.
  limpiarDatosPanel();
  state.panel.online = false;
  state.panel.kpis = null;
  state.panel.metricas = null;
  state.dashboard.role = null;
}

export async function loadSession() {
  if (!session.token) { clearSession(); return null; }
  try {
    const data = await apiRequest('/auth/me', { authenticated: true });
    session.user = aUsuario(data.usuario);
    aplicarPerfilSesion();
  } catch {
    clearSession();
  }
  session.loaded = true;
  return session.user;
}
