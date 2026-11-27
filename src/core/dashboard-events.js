import { state } from './state.js';
import { products, findProduct, img } from './data.js';
import { reports, users, inventario, panelEstado } from './dashboard-data.js';
import { render, navigate, goBack } from './router.js';
import { showToast } from './utils.js';
import { downloadCsv, downloadFromEndpoint } from './csv.js';
import { csvRows } from './dashboard-csv.js';
import { readProductImage, clearProductImage } from './image-upload.js';
import { isAdminRole, dashboardBackView, nombreTienda } from './roles.js';
import {
  haySesion, crearProducto, actualizarProducto, eliminarProducto, cambiarEstadoProducto,
  cambiarUsuario, desbloquearUsuario, resolverReporte, guardarPerfil,
  ROL_VALOR, ESTADO_USUARIO_VALOR, sincronizarPaneles,
} from './dashboard-api.js';
import { synchronizeCatalog, idCategoria } from './catalog-api.js';

const closeOverlays = () => {
  state.modal = null;
  state.dashboard.detail = null;
};
const openDetail = (key) => {
  state.dashboard.detail = key;
  render();
};
const toggleMenu = (id) => {
  state.dashboard.menu = state.dashboard.menu === id ? null : id;
  render();
};
// Un clic dentro del diálogo no debe cerrarlo aunque el fondo lleve la acción.
const scopedClosest = (target, selector) => {
  const found = target.closest(selector);
  if (!found) return null;
  const dialog = target.closest('[data-dialog]');
  if (dialog && found.contains(dialog)) return null;
  return found;
};
const resolveControl = (event, selector) => {
  const control = scopedClosest(event.target, selector);
  if (control?.closest('form')) event.preventDefault();
  return control;
};
const openUser = (id, editing) => {
  state.dashboard.menu = null;
  state.modal = { type: 'user', userId: Number(id), editing };
  render();
};
const producto = (id) => inventario.find((item) => item.id === Number(id)) ?? findProduct(id);

// Sin sesión (backend apagado) las vistas siguen operando en memoria, pero el
// aviso lo dice con todas las letras: nada de eso se guarda en PostgreSQL.
const AVISO_SIN_API = 'Cambio aplicado solo en pantalla: no hay sesión ni API conectada.';

const ocupadas = new Set();
async function guardar(clave, tarea, alTerminar) {
  if (ocupadas.has(clave)) return;
  ocupadas.add(clave);
  try {
    const valor = await tarea();
    if (valor === null) showToast(AVISO_SIN_API);
    else if (alTerminar) alTerminar(valor);
    else showToast('Guardado en el servidor');
  } catch (error) {
    // El backend responde mensajes claros: se muestran tal cual.
    showToast(error?.message ?? 'No se pudo completar la operación.');
  } finally {
    ocupadas.delete(clave);
  }
}

const recargar = async () => {
  await Promise.all([sincronizarPaneles({ forzar: true }), synchronizeCatalog()]);
};

const accionesProducto = (id, accion) => `producto-${id}-${accion}`;

const actions = {
  'close-modal': () => {
    closeOverlays();
    render();
  },
  'toggle-menu': (element) => toggleMenu(element.dataset.menu),
  'new-product': () => {
    state.dashboard.detail = null;
    state.dashboard.imagePreview = null;
    state.dashboard.imageFile = null;
    state.modal = { type: 'product' };
    render();
  },
  'go-back': (element) => goBack(element.dataset.fallback || 'home'),
  'edit-product': (element) => {
    state.dashboard.menu = null;
    const encontrado = producto(element.dataset.id);
    if (!encontrado) {
      showToast('El producto ya no está disponible.');
      render();
      return;
    }
    navigate('edit-product', { selected: encontrado });
  },
  'view-product': (element) => {
    state.dashboard.menu = null;
    const encontrado = producto(element.dataset.id);
    if (!encontrado) {
      showToast('El producto ya no está disponible.');
      render();
      return;
    }
    navigate('detail', { selected: encontrado });
  },
  // El menú del vendedor alterna publicado ⇄ pausado con PATCH /products/:id/status.
  'toggle-product': (element) => {
    const id = Number(element.dataset.id);
    const actual = producto(id);
    state.dashboard.menu = null;
    render();
    if (!actual) return;
    const siguiente = actual.status === 'pausado' ? 'publicado' : 'pausado';
    guardar(accionesProducto(id, 'status'), async () => {
      if (!haySesion()) {
        actual.status = siguiente;
        return null;
      }
      await cambiarEstadoProducto(id, siguiente);
      await recargar();
      return `Publicación ${siguiente === 'publicado' ? 'activada' : 'pausada'}.`;
    }, (mensaje) => showToast(mensaje));
  },
  'unpublish-product': (element) => {
    const id = Number(element.dataset.id);
    state.dashboard.menu = null;
    render();
    guardar(accionesProducto(id, 'status'), async () => {
      if (!haySesion()) return null;
      await cambiarEstadoProducto(id, 'pausado');
      await recargar();
      return 'Publicación retirada del catálogo.';
    }, (mensaje) => showToast(mensaje));
  },
  'delete-product': (element) => {
    const id = Number(element.dataset.id);
    const actual = producto(id);
    state.dashboard.menu = null;
    render();
    if (!actual) return;
    if (!window.confirm(`¿Eliminar "${actual.name}" del catálogo? Esta acción no se puede deshacer.`)) return;
    guardar(accionesProducto(id, 'delete'), async () => {
      if (!haySesion()) {
        const indice = products.findIndex((item) => item.id === id);
        if (indice >= 0) products.splice(indice, 1);
        return null;
      }
      await eliminarProducto(id);
      await recargar();
      return 'Producto eliminado.';
    }, (mensaje) => showToast(mensaje));
  },
  'review-report': (element) => navigate('report-review', { reportId: Number(element.dataset.id) }),
  'export-csv': async () => {
    const tab = state.dashboard.tab;
    // Con sesión activa el CSV lo sirve la API: sale del mismo cruce de tablas que ve
    // la administración y no depende de lo que haya cargado la pestaña en pantalla.
    if (tab === 'reports' && haySesion()) {
      try {
        await downloadFromEndpoint('/api/reports/export?alcance=detallado', 'techmarket-reportes.csv');
        showToast('CSV del servidor descargado');
        return;
      } catch (error) {
        showToast(`El servidor no pudo exportar: ${error.message}`);
      }
    }
    downloadCsv(`techmarket-${tab}.csv`, csvRows(tab));
    showToast('Archivo CSV descargado');
  },
  'remove-image': () => {
    clearProductImage();
    render();
  },
  'view-user': (element) => openUser(element.dataset.id, false),
  'edit-user': (element) => openUser(element.dataset.id, true),
  'change-role': (element) => openUser(element.dataset.id, true),
  'deactivate-user': (element) => {
    const user = users.find((item) => item.id === Number(element.dataset.id));
    state.dashboard.menu = null;
    if (!user) {
      render();
      return;
    }
    render();
    const suspender = user.rawStatus ? user.rawStatus === 'activo' : user.status === 'Activo';
    const estado = suspender ? 'suspendido' : 'activo';
    guardar(`usuario-${user.id}-estado`, async () => {
      if (haySesion()) await cambiarUsuario(user.id, { estado });
      else {
        user.status = suspender ? 'Inactivo' : 'Activo';
        user.rawStatus = estado;
        return null;
      }
      await recargar();
      return `${user.name} ${suspender ? 'fue suspendida' : 'quedó reactivada'}.`;
    }, (mensaje) => showToast(mensaje));
  },
  'aprobar-tienda': (element) => {
    const usuario = users.find((item) => item.id === Number(element.dataset.id));
    state.dashboard.menu = null;
    if (!usuario) {
      render();
      return;
    }
    render();
    guardar(`usuario-${usuario.id}-aprobar`, async () => {
      if (haySesion()) await cambiarUsuario(usuario.id, { estado: 'activo' });
      else { usuario.rawStatus = 'activo'; usuario.status = 'Activo'; }
      await recargar();
      return `${usuario.tienda || usuario.name} quedó aprobada: ya puede vender.`;
    }, (mensaje) => showToast(mensaje));
  },
  'unlock-user': (element) => {
    const user = users.find((item) => item.id === Number(element.dataset.id));
    state.dashboard.menu = null;
    if (!user) {
      render();
      return;
    }
    render();
    guardar(`usuario-${user.id}-unlock`, async () => {
      if (haySesion()) await desbloquearUsuario(user.id);
      else user.bloqueadoHasta = null;
      await recargar();
      return `Se limpiaron los intentos fallidos de ${user.name}.`;
    }, (mensaje) => showToast(mensaje));
  },
};

// Traduce la decisión elegida en la pantalla de moderación al estado del backend.
const DECISIONES = {
  'Marcar como resuelto': 'resuelto',
  'Solicitar corrección al vendedor': 'en_revision',
  'Escalar a revisión legal': 'en_revision',
};

const handleProductForm = (form, value) => {
  const admin = isAdminRole();
  const sellerId = Number(form.querySelector('[name="sellerId"]')?.value ?? value('sellerId')) || null;
  const imagen = state.dashboard.imagenUrl ?? (state.dashboard.imagePreview?.startsWith('blob:') ? null : state.dashboard.imagePreview);

  const datos = {
    name: value('name'),
    category: value('category'),
    categoryId: form.querySelector('[name="categoryId"]')?.value
      ?? datos2CategoryId(value('category')),
    price: Number(value('price')),
    stock: Number(value('stock')),
    description: value('description'),
    image: imagen ?? null,
    ...(admin && sellerId ? { sellerId } : {}),
    ...(value('seller') ? { seller: value('seller') } : {}),
  };

  const validar = () => {
    if (datos.name.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
    if (!Number.isFinite(datos.price) || datos.price < 0) return 'Escribe un precio válido.';
    if (!Number.isInteger(datos.stock) || datos.stock < 0) return 'El stock debe ser un número entero.';
    if (admin && form.dataset.productForm === 'create' && !datos.sellerId) return 'Elige el vendedor de la publicación.';
    return null;
  };
  const error = validar();
  if (error) {
    showToast(error);
    return;
  }

  if (form.dataset.productForm === 'edit' && state.selected) {
    const id = state.selected.id;
    guardar('producto-edit', async () => {
      if (haySesion()) await actualizarProducto(id, datos);
      else Object.assign(state.selected, { ...datos, image: datos.image || state.selected.image });
      state.dashboard.imagePreview = null;
      state.dashboard.imageFile = null;
      state.dashboard.imagenUrl = null;
      navigate(dashboardBackView());
      if (!haySesion()) showToast(AVISO_SIN_API);
      else showToast('Producto actualizado en el catálogo');
    });
    return;
  }

  guardar('producto-create', async () => {
    if (haySesion()) {
      const creado = await crearProducto(datos);
      await recargar();
      if (isAdminRole()) state.dashboard.tab = 'products';
      state.dashboard.imagePreview = null;
      state.dashboard.imageFile = null;
      state.dashboard.imagenUrl = null;
      closeOverlays();
      render();
      showToast(`"${creado?.name ?? 'Producto'}" publicado en el catálogo`);
      return;
    }
    products.unshift({
      id: -Date.now(), ...datos,
      image: datos.image || img('photo-1517694712202-6928765be30be'),
      rating: 'Nuevo', reviews: 0, oldPrice: null, tag: 'Nuevo', specs: [], status: 'publicado',
    });
    if (isAdminRole()) state.dashboard.tab = 'products';
    state.dashboard.imagePreview = null;
    state.dashboard.imageFile = null;
    closeOverlays();
    render();
    showToast(AVISO_SIN_API);
  });
};

// Sin API, la categoría se resuelve contra la maqueta.
function datos2CategoryId(nombre) {
  const coincidencia = products.find((item) => item.category === nombre);
  return coincidencia?.categoryId ?? null;
}

const handleUserForm = (value) => {
  const user = users.find((item) => item.id === state.modal?.userId);
  if (!user) return;
  const rol = ROL_VALOR[value('role')] ?? user.rawRole;
  const estado = ESTADO_USUARIO_VALOR[value('status')] ?? user.rawStatus;
  guardar(`usuario-${user.id}`, async () => {
    if (haySesion()) {
      await cambiarUsuario(user.id, { rol, estado });
      await recargar();
      closeOverlays();
      render();
      showToast(`${user.name}: rol ${value('role').toLowerCase()} · ${value('status').toLowerCase()}`);
      return;
    }
    user.role = value('role') || user.role;
    user.status = value('status') || user.status;
    closeOverlays();
    render();
    showToast(AVISO_SIN_API);
  });
};

const handleReportForm = (value) => {
  const reporte = reports.find((item) => item.id === state.reportId) ?? reports[0];
  if (!reporte) return;
  const estado = DECISIONES[value('resolution')] ?? 'en_revision';
  const notas = value('notes');
  if (estado === 'resuelto' && notas.length < 5) {
    showToast('Para cerrar el reporte escribe una resolución de al menos 5 caracteres.');
    return;
  }
  const resolucion = `${value('resolution')}${notas ? ` · ${notas}` : ''}`;
  guardar(`reporte-${reporte.id}`, async () => {
    if (haySesion()) {
      const actualizado = await resolverReporte(reporte.id, { estado, resolucion });
      state.dashboard.tab = 'reports';
      navigate('admin');
      showToast(`Reporte ${actualizado?.estado === 'resuelto' ? 'cerrado' : 'en revisión'}: ${reporte.subject}`);
      return;
    }
    reporte.status = estado === 'resuelto' ? 'Resuelto' : 'En revisión';
    reporte.resolucion = resolucion;
    state.dashboard.tab = 'reports';
    navigate('admin');
    showToast(AVISO_SIN_API);
  });
};

const handleProfileForm = (value) => {
  const cambios = {
    nombre: value('storeName') || state.profile.storeName,
    tienda: value('storeName') || state.profile.storeName,
    telefono: value('phone'),
    ubicacion: value('location'),
    descripcion: value('bio'),
  };
  const anterior = state.profile.storeName;
  guardar('perfil', async () => {
    if (haySesion()) {
      await guardarPerfil(cambios);
      Object.assign(state.profile, {
        storeName: cambios.tienda,
        phone: cambios.telefono || state.profile.phone,
        location: cambios.ubicacion || state.profile.location,
        bio: cambios.descripcion || state.profile.bio,
      });
      await recargar();
      render();
      showToast('Perfil actualizado en la base de datos');
      return;
    }
    Object.entries(state.profile).forEach(([clave]) => {
      const nuevo = value(clave === 'storeName' ? 'storeName' : clave);
      if (nuevo) state.profile[clave] = nuevo;
    });
    // Renombrar la tienda mantiene coherentes las publicaciones del panel de vendedor.
    products.forEach((item) => {
      if (item.seller === anterior) item.seller = state.profile.storeName;
    });
    inventario.forEach((item) => {
      if (item.seller === anterior) item.seller = state.profile.storeName;
    });
    render();
    showToast(AVISO_SIN_API);
  });
};

const handleForm = (form) => {
  const data = new FormData(form);
  const value = (key) => String(data.get(key) ?? '').trim();

  if (form.dataset.profileForm !== undefined) return handleProfileForm(value);
  if (form.dataset.productForm) return handleProductForm(form, value);
  if (form.dataset.userForm !== undefined) return handleUserForm(value);
  if (form.dataset.reportForm !== undefined) return handleReportForm(value);
  return undefined;
};

document.addEventListener('click', (event) => {
  // Los botones de envío ya se atienden en el evento submit del formulario.
  if (event.target.closest('button[type="submit"]')) return;

  const navigateTarget = resolveControl(event, '[data-navigate]');
  if (navigateTarget) {
    navigate(navigateTarget.dataset.navigate);
    return;
  }

  const tab = resolveControl(event, '[data-tab]');
  if (tab) {
    state.dashboard.tab = tab.dataset.tab;
    state.dashboard.menu = null;
    render();
    return;
  }

  const detail = resolveControl(event, '[data-detail]');
  if (detail) {
    openDetail(detail.dataset.detail);
    return;
  }

  const action = resolveControl(event, '[data-action]');
  if (!action) return;

  event.stopPropagation();
  actions[action.dataset.action]?.(action, event);
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-profile-form], form[data-product-form], form[data-user-form], form[data-report-form]');
  if (!form) return;
  event.preventDefault();
  handleForm(form);
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-image-input]')) readProductImage(event.target.files?.[0]);
  // El selector muestra el nombre; el campo oculto lleva el id que exige la API.
  if (event.target.matches('[data-category-select]')) {
    const oculto = event.target.form?.querySelector('[name=\"categoryId\"]');
    if (oculto) oculto.value = idCategoria(event.target.value) ?? '';
  }
});
document.addEventListener('dragover', (event) => {
  const zone = event.target.closest?.('.image-upload');
  if (!zone) return;
  event.preventDefault();
  zone.classList.add('is-dragging');
});
document.addEventListener('dragleave', (event) => {
  event.target.closest?.('.image-upload')?.classList.remove('is-dragging');
});
document.addEventListener('drop', (event) => {
  const zone = event.target.closest?.('.image-upload');
  if (!zone) return;
  event.preventDefault();
  zone.classList.remove('is-dragging');
  readProductImage(event.dataTransfer?.files?.[0]);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (state.modal || state.dashboard.detail) {
    closeOverlays();
    render();
  }
});

// Aviso visible cuando la API respondió mal o está apagada: el panel lo muestra
// en su cabecera mediante panelEstado (fuente 'demo' con mensaje de error).
export const estadoPanel = () => panelEstado;
