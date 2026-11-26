import { apiRequest } from './api.js';
import { session } from './session.js';
import { state } from './state.js';

// Libreta de direcciones y métodos de pago de la CUENTA ACTUAL.
// El servidor toma el destinatario de la sesión: aquí no se envía ningún id de usuario.

export const haySesion = () => Boolean(session.token);

export const cargarDirecciones = async () => {
  if (!haySesion()) { state.direcciones = []; return state.direcciones; }
  const datos = await apiRequest('/direcciones', { authenticated: true });
  state.direcciones = datos.direcciones || [];
  return state.direcciones;
};

export const cargarMetodos = async () => {
  if (!haySesion()) { state.metodos = []; return state.metodos; }
  const datos = await apiRequest('/metodos-pago', { authenticated: true });
  state.metodos = datos.metodos || [];
  return state.metodos;
};

// Carga tolerante: sin API activa la pantalla sigue mostrando lo que ya había.
export const cargarLibreta = async () => {
  const [direcciones, metodos] = await Promise.allSettled([cargarDirecciones(), cargarMetodos()]);
  return {
    direcciones: direcciones.status === 'fulfilled' ? direcciones.value : state.direcciones,
    metodos: metodos.status === 'fulfilled' ? metodos.value : state.metodos,
  };
};

export const crearDireccion = (datos) => apiRequest('/direcciones', { method: 'POST', authenticated: true, body: datos });
export const actualizarDireccion = (id, datos) => apiRequest(`/direcciones/${encodeURIComponent(id)}`, { method: 'PUT', authenticated: true, body: datos });
export const eliminarDireccion = (id) => apiRequest(`/direcciones/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true });
export const usarDireccionPredeterminada = (id) => apiRequest(`/direcciones/${encodeURIComponent(id)}/predeterminada`, { method: 'POST', authenticated: true });

export const crearMetodo = (datos) => apiRequest('/metodos-pago', { method: 'POST', authenticated: true, body: datos });
export const confirmarMetodo = (id) => apiRequest(`/metodos-pago/${encodeURIComponent(id)}/confirmar`, { method: 'POST', authenticated: true });
export const usarMetodoPredeterminado = (id) => apiRequest(`/metodos-pago/${encodeURIComponent(id)}/predeterminado`, { method: 'POST', authenticated: true });
export const eliminarMetodo = (id) => apiRequest(`/metodos-pago/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true });

export const direccionPorId = (id) => state.direcciones.find((d) => String(d.id) === String(id)) ?? null;
export const metodoPorId = (id) => state.metodos.find((m) => String(m.id) === String(id)) ?? null;
export const direccionPredeterminada = () => state.direcciones.find((d) => d.predeterminada) ?? state.direcciones[0] ?? null;
export const metodoPredeterminado = () => state.metodos.find((m) => m.predeterminado && m.confirmadoEn) ?? state.metodos.find((m) => m.confirmadoEn) ?? null;

// Texto legible del destino, igual que lo congela el servidor.
export const destinoTexto = (d) => {
  if (!d) return '';
  // Misma forma que usa el servidor al congelar el destino del pedido.
  const calle = [d.calle, d.numeroExterior].filter(Boolean).join(' ');
  const zona = [d.colonia, d.municipio].filter(Boolean).join(', ');
  const cpEstado = [d.estado, d.codigoPostal].filter(Boolean).join(' ');
  return [
    d.destinatario,
    d.telefono ? `Tel. ${d.telefono}` : '',
    calle,
    zona,
    [d.ciudad, cpEstado].filter(Boolean).join(', '),
    d.pais,
  ].filter(Boolean).join(' · ');
};

// Preselecciones del carrito: la predeterminada de cada libreta, si existe.
export const prepararSeleccion = () => {
  const direccion = direccionPredeterminada();
  const metodo = metodoPredeterminado();
  if (!state.seleccion.direccionId && direccion) state.seleccion.direccionId = direccion.id;
  if (!state.seleccion.metodoPagoId && metodo) state.seleccion.metodoPagoId = metodo.id;
};
