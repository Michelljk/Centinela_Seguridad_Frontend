import { state } from './state.js';
import { products, findProduct, img } from './data.js';
import { reports, users } from './dashboard-data.js';
import { render, navigate, goBack } from './router.js';
import { showToast } from './utils.js';
import { downloadCsv } from './csv.js';
import { csvRows } from './dashboard-csv.js';
import { readProductImage, clearProductImage } from './image-upload.js';
import { isAdminRole, dashboardBackView } from './roles.js';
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
const actions = {
  'close-modal': () => {
    closeOverlays();
    render();
  },
  'toggle-menu': (element) => toggleMenu(element.dataset.menu),
  'new-product': () => {
    state.dashboard.detail = null;
    state.dashboard.imagePreview = null;
    state.modal = { type: 'product' };
    render();
  },
  'go-back': (element) => goBack(element.dataset.fallback || 'home'),
  'edit-product': (element) => {
    state.dashboard.menu = null;
    navigate('edit-product', { selected: findProduct(element.dataset.id) });
  },
  'view-product': (element) => {
    state.dashboard.menu = null;
    navigate('detail', { selected: findProduct(element.dataset.id) });
  },
  'toggle-product': (element) => {
    state.dashboard.menu = null;
    render();
    showToast(`Producto #${element.dataset.id} marcado para desactivarse`);
  },
  'unpublish-product': (element) => {
    state.dashboard.menu = null;
    render();
    showToast(`Publicación #${element.dataset.id} retirada. Pendiente de conectar con la API`);
  },
  'review-report': (element) => navigate('report-review', { reportId: Number(element.dataset.id) }),
  'export-csv': () => {
    downloadCsv(`techmarket-${state.dashboard.tab}.csv`, csvRows(state.dashboard.tab));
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
    if (!user) return;
    state.dashboard.menu = null;
    user.status = user.status === 'Inactivo' ? 'Activo' : 'Inactivo';
    render();
    showToast(`${user.name} pasó a ${user.status.toLowerCase()}`);
  },
};
const handleForm = (form) => {
  const data = new FormData(form);
  const value = (key) => String(data.get(key) ?? '').trim();

  if (form.dataset.profileForm !== undefined) {
    const previousName = state.profile.storeName;
    Object.entries(state.profile).forEach(([key]) => {
      const next = value(key);
      if (next) state.profile[key] = next;
    });
    // Renombrar la tienda mantiene coherentes las publicaciones del panel de vendedor.
    products.forEach((product) => {
      if (product.seller === previousName) product.seller = state.profile.storeName;
    });
    render();
    showToast('Perfil actualizado');
    return;
  }

  if (form.dataset.productForm) {
    const product = {
      name: value('name'),
      category: value('category'),
      price: Number(value('price')) || 0,
      stock: Number(value('stock')) || 0,
      description: value('description'),
      seller: value('seller') || state.profile.storeName,
      image: state.dashboard.imagePreview,
    };

    if (form.dataset.productForm === 'edit' && state.selected) {
      Object.assign(state.selected, { ...product, image: product.image || state.selected.image });
      state.dashboard.imagePreview = null;
      navigate(dashboardBackView());
      showToast('Producto actualizado');
    } else {
      products.unshift({
        id: Date.now(),
        ...product,
        image: product.image || img('photo-1517694712202-6928765be30be'),
        rating: 'Nuevo',
        reviews: 0,
        oldPrice: null,
        tag: 'Nuevo',
        specs: [],
      });
      if (isAdminRole()) state.dashboard.tab = 'products';
      state.dashboard.imagePreview = null;
      closeOverlays();
      render();
      showToast('Producto publicado correctamente. Pendiente de conectar con la API');
    }
    return;
  }

  if (form.dataset.userForm !== undefined) {
    const user = users.find((item) => item.id === state.modal?.userId);
    if (!user) return;
    user.role = value('role') || user.role;
    user.status = value('status') || user.status;
    closeOverlays();
    render();
    showToast(`Cuenta de ${user.name} actualizada`);
    return;
  }

  if (form.dataset.reportForm !== undefined) {
    const report = reports.find((item) => item.id === state.reportId) ?? reports[0];
    report.status = 'Resuelto';
    state.dashboard.tab = 'reports';
    navigate('admin');
    showToast(`Reporte ${report.subject} resuelto`);
  }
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
