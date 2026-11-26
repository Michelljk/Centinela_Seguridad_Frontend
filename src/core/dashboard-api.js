import { apiRequest } from './api.js';
import { session , loadSession} from './session.js';
import { state } from './state.js';
import { products, img } from './data.js';
import {
  adminMetrics, salesTrends, sales, orders, reviews, users, reports, inventario, panelEstado,
  restaurarDemo,
} from './dashboard-data.js';
import { isAdminRole, normalizeRole, roles as ROLES } from './roles.js';
import { render } from './router.js';

// Capa que convierte las respuestas de la API de TechMarket en las colecciones
// que consumen las vistas de vendedor y administración. Las mutaciones se hacen
// sobre los propios arreglos exportados (splice) para que las vistas sigan
// leyéndolas de forma síncrona, igual que hace catalog-api.js con el catálogo.

const ROL_TEXTO = { comprador: 'Comprador', vendedor: 'Vendedor', administrador: 'Administrador' };
const ESTADO_USUARIO = { activo: 'Activo', pendiente: 'Pendiente', suspendido: 'Inactivo' };
const ESTADO_VENTA = { pendiente: 'Pendiente', en_camino: 'En camino', completado: 'Completado', cancelado: 'Cancelado' };
const ESTADO_PEDIDO = { pendiente: 'Pendiente', en_camino: 'En camino', completado: 'Entregado', cancelado: 'Cancelado' };
const ESTADO_REPORTE = { abierto: 'Abierto', en_revision: 'En revisión', resuelto: 'Resuelto', rechazado: 'Rechazado' };
const ESTADO_PRODUCTO = { publicado: 'Publicado', pausado: 'Pausado', agotado: 'Agotado' };

// El formulario inverso (etiqueta visible → valor del backend).
export const ESTADO_USUARIO_VALOR = { Activo: 'activo', Pendiente: 'pendiente', Inactivo: 'suspendido' };
export const ROL_VALOR = { Comprador: 'comprador', Vendedor: 'vendedor', Administrador: 'administrador' };

const fecha = (valor) => (valor ? new Date(valor).toISOString().slice(0, 10) : '');
const numero = (valor) => (valor === null || valor === undefined || valor === '' ? 0 : Number(valor));
const reemplazar = (arreglo, nuevos) => arreglo.splice(0, arreglo.length, ...nuevos);
const imagen = (producto, pista) => producto.image || img(pista ?? 'photo-1498050108023-c5249f4df085');

export const haySesion = () => Boolean(session.token);
export const puedeGestionar = () => {
  const rol = normalizeRole(session.user?.role);
  return rol === ROLES.seller || rol === ROLES.admin;
};

const marcar = (fuente, error = null) => {
  panelEstado.fuente = fuente;
  panelEstado.error = error;
  panelEstado.ultimo = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
};

// ---------------------------------------------------------------------------
// Catálogo gestionable (incluye publicaciones pausadas)
// ---------------------------------------------------------------------------

const aProductoGestionado = (p) => ({
  id: Number(p.id),
  name: p.name,
  description: p.description ?? '',
  price: numero(p.price),
  stock: numero(p.stock),
  image: imagen(p),
  category: p.category ?? 'Tecnología',
  seller: p.seller ?? 'TechMarket',
  sellerId: Number(p.sellerId),
  categoryId: Number(p.categoryId),
  status: p.status,
  estado: ESTADO_PRODUCTO[p.status] ?? p.status,
  rating: p.rating ?? null,
  reviews: numero(p.reviews),
  creado: fecha(p.createdAt),
  specs: [],
});

export async function sincronizarInventario() {
  if (!puedeGestionar()) {
    reemplazar(inventario, []);
    return 0;
  }
  const datos = await apiRequest('/products/manage?limit=50', { authenticated: true });
  const filas = (datos.products ?? []).map(aProductoGestionado);
  reemplazar(inventario, filas);
  return filas.length;
}

// ---------------------------------------------------------------------------
// Panel de vendedor
// ---------------------------------------------------------------------------

const ESTADO_PAGO = { pendiente: 'Por confirmar', confirmado: 'Confirmado', rechazado: 'Rechazado', reembolsado: 'Reembolsado' };

const aVenta = (v) => ({
  id: v.folio,
  pedidoId: v.pedidoId,
  date: fecha(v.creadoEn),
  buyer: v.comprador,
  productId: v.productoId === null ? null : Number(v.productoId),
  productName: v.producto,
  category: v.categoria ?? '',
  units: numero(v.cantidad),
  unitPrice: numero(v.precioUnitario),
  status: ESTADO_VENTA[v.estado] ?? v.estado,
  rawStatus: v.estado,
  // El vendedor necesita el destino para preparar el envío y el medio de pago
  // para saber si el pedido ya quedó confirmado.
  address: v.direccionEnvio ?? '',
  payment: v.metodoPagoDetalle ?? '',
  paymentState: ESTADO_PAGO[v.estadoPago] ?? v.estadoPago ?? '',
});

const aPedido = (p) => ({
  id: p.folio,
  pedidoId: p.pedidoId,
  buyer: p.comprador,
  productId: p.productoId === null ? null : Number(p.productoId),
  productName: p.producto,
  units: numero(p.cantidad),
  total: numero(p.importe),
  date: fecha(p.creadoEn),
  status: ESTADO_PEDIDO[p.estado] ?? p.estado,
  rawStatus: p.estado,
  address: p.direccionEnvio ?? '',
  payment: p.metodoPagoDetalle ?? '',
  paymentState: ESTADO_PAGO[p.estadoPago] ?? p.estadoPago ?? '',
});

const aResena = (r) => ({
  id: r.id,
  author: r.autor ?? r.author,
  rating: numero(r.estrellas ?? r.rating),
  date: fecha(r.creadoEn ?? r.date),
  productId: Number(r.productoId ?? r.productId),
  comment: r.comentario ?? r.comment ?? '',
});

// Convierte la respuesta del dashboard en el estado local del panel.
function aplicarPanelVendedor(datos) {
  const kpi = datos.kpis ?? {};

  reemplazar(sales, (datos.ventas ?? []).map(aVenta));
  reemplazar(orders, (datos.pedidos ?? []).map(aPedido));
  reemplazar(reviews, (datos.resenas ?? []).map(aResena));

  Object.keys(salesTrends).forEach((clave) => {
    const serie = datos.tendencias?.[clave];
    if (Array.isArray(serie) && serie.length) salesTrends[clave] = serie.map(([etiqueta, valor]) => [etiqueta, numero(valor)]);
  });

  state.panel.kpis = kpi;
  state.panel.vendedorId = datos.vendedorId ?? null;
  state.panel.rango = kpi.rango ?? state.dashboard.range;

  // adminMetrics también alimenta el desglose de KPIs en algunos navegadores de la vista.
  adminMetrics.revenue = numero(kpi.ingresos);
  adminMetrics.publications = numero(kpi.productos);
  adminMetrics.activePublications = numero(kpi.productosActivos);
  adminMetrics.users = numero(kpi.pedidos);
}

// ---------------------------------------------------------------------------
// Panel de administración
// ---------------------------------------------------------------------------

const aUsuario = (u) => ({
  id: Number(u.id),
  name: u.nombre,
  email: u.correo,
  role: ROL_TEXTO[u.rol] ?? u.rol,
  registered: fecha(u.creadoEn),
  status: ESTADO_USUARIO[u.estado] ?? u.estado,
  rawStatus: u.estado,
  rawRole: u.rol,
  tienda: u.tienda ?? null,
  telefono: u.telefono ?? '',
  ubicacion: u.ubicacion ?? '',
  compras: numero(u.compras),
  publicaciones: numero(u.publicaciones),
  intentosFallidos: numero(u.intentosFallidos),
  bloqueadoHasta: u.bloqueadoHasta ?? null,
  ultimoAcceso: fecha(u.ultimoAcceso),
});

const aReporte = (r) => ({
  id: Number(r.id),
  subject: r.asunto ?? `Reporte #${r.id}`,
  reason: r.motivo,
  reporter: r.autor?.nombre ?? 'Sistema',
  date: fecha(r.creadoEn),
  status: ESTADO_REPORTE[r.estado] ?? r.estado,
  rawStatus: r.estado,
  tipo: r.tipo,
  referencia: numero(r.referencia),
  responsable: r.responsable ?? null,
  productoId: r.productoId ? Number(r.productoId) : null,
  resolucion: r.resolucion ?? '',
  resueltoEn: fecha(r.resueltoEn),
  asignado: r.asignado?.nombre ?? null,
});

function aplicarPanelAdmin(datos) {
  const m = datos.metricas ?? {};
  adminMetrics.revenue = numero(m.ingresos);
  adminMetrics.revenueChange = numero(m.variacionMes);
  adminMetrics.users = numero(m.usuarios);
  adminMetrics.newUsers = numero(m.nuevosUsuarios);
  adminMetrics.publications = numero(m.publicaciones);
  adminMetrics.activePublications = numero(m.publicacionesActivas);
  adminMetrics.openReports = numero(m.reportesAbiertos);

  state.panel.metricas = m;
  state.panel.kpis = null;
  state.panel.suspendidos = numero(m.suspendidos);
  state.panel.pedidosPendientes = numero(m.pedidosPendientes);

  Object.keys(salesTrends).forEach((clave) => {
    const serie = datos.tendencias?.[clave];
    if (Array.isArray(serie) && serie.length) salesTrends[clave] = serie.map(([etiqueta, valor]) => [etiqueta, numero(valor)]);
  });

  reemplazar(sales, (datos.ventas ?? []).map(aVenta));
  reemplazar(orders, (datos.pedidos ?? []).map(aPedido));
}

// ---------------------------------------------------------------------------
// Sincronización completa de un panel
// ---------------------------------------------------------------------------

const cargarUsuarios = async () => {
  // La lista completa es privativa de administración; un vendedor no la puede pedir.
  if (!isAdminRole()) return 0;
  const datos = await apiRequest('/users?porPagina=100', { authenticated: true });
  reemplazar(users, (datos.usuarios ?? []).map(aUsuario));
  return users.length;
};

const cargarReportes = async () => {
  const datos = await apiRequest('/reports?porPagina=100', { authenticated: true });
  reemplazar(reports, (datos.reportes ?? []).map(aReporte));
};

export async function sincronizarPaneles({ forzar = false } = {}) {
  // Si administración aprobó la tienda, el aviso del panel debe esfumarse solo.
  if (haySesion() && state.view === 'seller') await loadSession().catch(() => {});
  if (!haySesion()) {
    marcar('demo');
    return false;
  }
  if (panelEstado.cargando && !forzar) return false;

  panelEstado.cargando = true;
  render();

  try {
    const rol = normalizeRole(session.user?.role);
    const peticiones = [];

    if (rol === ROLES.admin) {
      peticiones.push(sincronizarInventario());
      peticiones.push(apiRequest(`/admin/dashboard?range=${state.dashboard.range}`, { authenticated: true }).then(aplicarPanelAdmin));
      peticiones.push(cargarUsuarios());
      peticiones.push(cargarReportes());
    } else if (rol === ROLES.seller) {
      peticiones.push(sincronizarInventario());
      peticiones.push(apiRequest(`/seller/dashboard?range=${state.dashboard.range}`, { authenticated: true }).then(aplicarPanelVendedor));
    } else {
      // Un comprador no tiene panel: no se pide nada privado.
      panelEstado.cargando = false;
      marcar('demo');
      return false;
    }

    await Promise.all(peticiones);
    state.panel.online = true;
    marcar('api');
    return true;
  } catch (error) {
    state.panel.online = false;
    marcar('demo', error.message);
    console.warn('Panel sin datos de la API:', error.message);
    return false;
  } finally {
    panelEstado.cargando = false;
    render();
  }
}

// ---------------------------------------------------------------------------
// Mutaciones (todas devuelven null cuando no hay sesión: la vista aplica el
// comportamiento local y el aviso indica que no se guardó en el servidor)
// ---------------------------------------------------------------------------

const relamer = async () => { await sincronizarPaneles({ forzar: true }); };

const prepararProducto = (producto) => {
  const categoria = (products.find((p) => p.category === producto.category));
  let categoryId = Number.isFinite(Number(producto.categoryId)) ? Number(producto.categoryId) : null;
  if (!categoryId) {
    const gestionado = inventario.find((p) => p.category === producto.category);
    categoryId = gestionado?.categoryId ?? null;
  }
  if (!categoryId && categoria) categoryId = null;
  return {
    name: producto.name,
    description: producto.description ?? '',
    price: numero(producto.price),
    stock: numero(producto.stock),
    categoryId,
    image: producto.image ?? null,
    ...(producto.status ? { status: producto.status } : {}),
    ...(producto.sellerId ? { sellerId: Number(producto.sellerId) } : {}),
  };
};

export async function crearProducto(producto) {
  if (!haySesion()) return null;
  const cuerpo = prepararProducto(producto);
  if (!cuerpo.categoryId) throw new Error('Elige una categoría válida publicada por el catálogo.');
  if (isAdminRole() && !cuerpo.sellerId) throw new Error('Indica el vendedor de la publicación.');
  const datos = await apiRequest('/products', { method: 'POST', authenticated: true, body: cuerpo });
  await relamer();
  return datos.product;
}

export async function actualizarProducto(id, producto) {
  if (!haySesion()) return null;
  const datos = await apiRequest(`/products/${id}`, { method: 'PUT', authenticated: true, body: prepararProducto(producto) });
  await relamer();
  return datos.product;
}

export async function cambiarEstadoProducto(id, status) {
  if (!haySesion()) return null;
  const datos = await apiRequest(`/products/${id}/status`, { method: 'PATCH', authenticated: true, body: { status } });
  await relamer();
  return datos.product;
}

export async function ajustarStock(id, stock) {
  if (!haySesion()) return null;
  const datos = await apiRequest(`/products/${id}/stock`, { method: 'PATCH', authenticated: true, body: { stock: numero(stock) } });
  await relamer();
  return datos.product;
}

export async function eliminarProducto(id) {
  if (!haySesion()) return null;
  await apiRequest(`/products/${id}`, { method: 'DELETE', authenticated: true });
  await relamer();
  return true;
}

// El archivo se lee como base64: la API valida la firma binaria, no el nombre.
export const subirImagen = (archivo) => new Promise((resolver, rechazar) => {
  const lector = new FileReader();
  lector.onerror = () => rechazar(new Error('No se pudo leer el archivo.'));
  lector.onload = async () => {
    try {
      const datos = await apiRequest('/uploads', { method: 'POST', authenticated: true, body: { archivo: String(lector.result) } });
      await sincronizarInventario();
      resolver(datos);
    } catch (error) {
      rechazar(error);
    }
  };
  lector.readAsDataURL(archivo);
});

export async function cambiarUsuario(id, cambios) {
  if (!haySesion()) return null;
  const cuerpo = {};
  if (cambios.rol) cuerpo.rol = cambios.rol;
  if (cambios.estado) cuerpo.estado = cambios.estado;
  const datos = await apiRequest(`/users/${id}`, { method: 'PUT', authenticated: true, body: cuerpo });
  await Promise.all([cargarUsuarios(), sincronizarInventario().catch(() => {})]);
  return aUsuario(datos.usuario);
}

export async function desbloquearUsuario(id) {
  if (!haySesion()) return null;
  const datos = await apiRequest(`/users/${id}/unlock`, { method: 'POST', authenticated: true });
  await cargarUsuarios();
  return aUsuario(datos.usuario);
}

export async function resolverReporte(id, { estado, resolucion }) {
  if (!haySesion()) return null;
  const datos = await apiRequest(`/reports/${id}`, { method: 'PATCH', authenticated: true, body: { estado, resolucion } });
  await Promise.all([cargarReportes(), apiRequest('/admin/dashboard?range=month', { authenticated: true }).then(aplicarPanelAdmin).catch(() => {})]);
  return aReporte(datos.reporte);
}

export async function reportarPublicacion({ tipo, referencia, motivo }) {
  if (!haySesion()) return null;
  const datos = await apiRequest('/reports', { method: 'POST', authenticated: true, body: { tipo, referencia, motivo } });
  if (puedeGestionar()) await cargarReportes().catch(() => {});
  return datos.reporte;
}

// ---------------------------------------------------------------------------
// Reseñas públicas del producto (vista de detalle)
// ---------------------------------------------------------------------------

export async function cargarResenasProducto(productoId) {
  const datos = await apiRequest(`/products/${productoId}/reviews`);
  const lista = (datos.reviews ?? []).map((r) => ({
    id: r.id,
    author: r.author,
    rating: numero(r.rating),
    date: fecha(r.date),
    productId: Number(r.productId),
    comment: r.comment,
  }));
  state.panel.resenasProducto[productoId] = { lista, total: numero(datos.total), promedio: numero(datos.average), distribucion: datos.distribution ?? null };
  return state.panel.resenasProducto[productoId];
}

export async function publicarResena(productoId, { estrellas, comentario }) {
  if (!haySesion()) return null;
  const datos = await apiRequest(`/products/${productoId}/reviews`, {
    method: 'POST', authenticated: true, body: { estrellas, comentario },
  });
  await cargarResenasProducto(productoId).catch(() => {});
  return datos.review;
}

// ---------------------------------------------------------------------------
// Perfil de la cuenta (nombre de tienda, teléfono, ubicación, descripción)
// ---------------------------------------------------------------------------

// Al cerrar sesión se quitan los datos de la cuenta anterior del memory del navegador
// y el panel vuelve a la maqueta, que es lo que se puede revisar sin backend.
export function limpiarDatosPanel() {
  restaurarDemo();
  state.panel.resenasProducto = {};
  state.panel.kpis = null;
  state.panel.metricas = null;
  state.panel.vendedorId = null;
  state.panel.online = false;
  panelEstado.error = null;
  panelEstado.ultimo = null;
}

export async function guardarPerfil(cambios) {
  if (!haySesion()) return null;
  const datos = await apiRequest('/auth/me', {
    method: 'PUT', authenticated: true,
    body: { nombre: cambios.nombre, telefono: cambios.telefono, ubicacion: cambios.ubicacion, tienda: cambios.tienda, descripcionTienda: cambios.descripcion },
  });
  session.user = {
    ...session.user,
    name: datos.usuario.nombre,
    email: datos.usuario.correo,
    tienda: datos.usuario.tienda ?? null,
    telefono: datos.usuario.telefono ?? '',
    ubicacion: datos.usuario.ubicacion ?? '',
    descripcionTienda: datos.usuario.descripcionTienda ?? '',
  };
  await Promise.all([sincronizarInventario().catch(() => {}), cargarUsuarios().catch(() => {})]);
  return datos.usuario;
}
