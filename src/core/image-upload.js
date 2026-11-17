import { state } from './state.js';
import { showToast } from './utils.js';
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_SIZE_MB = 5;
const previewNodes = () => ({
  images: [...document.querySelectorAll('[data-preview-image]')],
  placeholders: [...document.querySelectorAll('[data-preview-placeholder]')],
  removeButtons: [...document.querySelectorAll('[data-action="remove-image"]')],
  states: [...document.querySelectorAll('[data-file-state]')],
});
const paint = (url, fileName) => {
  const { images, placeholders, removeButtons, states } = previewNodes();
  images.forEach((image) => {
    if (url) image.src = url;
    image.hidden = !url;
  });
  placeholders.forEach((node) => { node.hidden = Boolean(url); });
  removeButtons.forEach((button) => { button.hidden = !url; });
  states.forEach((node) => { node.textContent = fileName ?? 'Ningún archivo seleccionado'; });
};
const release = () => {
  if (state.dashboard.imagePreview?.startsWith('blob:')) URL.revokeObjectURL(state.dashboard.imagePreview);
};
// La imagen solo se previsualiza con un blob local: la subida real dependerá del endpoint del backend.
export const readProductImage = (file) => {
  if (!file) return;
  if (!ACCEPTED_TYPES.includes(file.type)) {
    showToast('Usa una imagen PNG, JPG o WebP');
    return;
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    showToast(`La imagen debe pesar menos de ${MAX_SIZE_MB} MB`);
    return;
  }
  release();
  state.dashboard.imagePreview = URL.createObjectURL(file);
  paint(state.dashboard.imagePreview, `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB`);
  showToast('Imagen cargada desde tu equipo');
};
export const clearProductImage = () => {
  release();
  state.dashboard.imagePreview = null;
  paint(null);
  const input = document.querySelector('[data-image-input]');
  if (input) input.value = '';
};
