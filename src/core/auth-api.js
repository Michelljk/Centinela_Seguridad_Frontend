import { apiRequest } from './api.js';

// Contratos del backend oficial: correo/clave y respuesta { token, usuario }.
export const authRequest = (path, body, { authenticated = false } = {}) =>
  apiRequest(`/auth/${path}`, { method: 'POST', body, authenticated });
