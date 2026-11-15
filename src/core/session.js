import { apiRequest } from './api.js';

// Token Bearer del backend oficial. sessionStorage evita persistirlo tras cerrar la pestaña.
// Para despliegue público convendría adoptar cookies HttpOnly, sujetas a cambio en el backend.
const TOKEN_KEY = 'centinela_bearer';
export const session = { user: null, token: sessionStorage.getItem(TOKEN_KEY), loaded: false };

export function setSession(data) {
  if (!data?.token || !data?.usuario) throw new Error('Respuesta de autenticación inválida.');
  session.token = data.token;
  sessionStorage.setItem(TOKEN_KEY, session.token);
  session.user = {
    id: data.usuario.id,
    name: data.usuario.nombre,
    email: data.usuario.correo,
    role: data.usuario.rol,
  };
  session.loaded = true;
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  session.token = null;
  session.user = null;
  session.loaded = true;
}

export async function loadSession() {
  if (!session.token) { clearSession(); return null; }
  try {
    const data = await apiRequest('/auth/me', { authenticated: true });
    session.user = {
      id: data.usuario.id, name: data.usuario.nombre,
      email: data.usuario.correo, role: data.usuario.rol,
    };
  } catch {
    clearSession();
  }
  session.loaded = true;
  return session.user;
}
