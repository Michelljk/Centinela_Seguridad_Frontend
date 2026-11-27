import { state } from './state.js';
import { showToast } from './utils.js';
import { subirImagen, haySesion } from './dashboard-api.js';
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
// La imagen se previsualiza al instante con un blob y se sube a POST /api/uploads:
// el estado guarda además la URL definitiva del servidor, que es la que se envía
// al crear o editar la publicación.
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
  state.dashboard.imageFile = file;
  state.dashboard.imagenUrl = null;
  state.dashboard.imagePreview = URL.createObjectURL(file);
  paint(state.dashboard.imagePreview, `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB · subiendo…`);

  if (!haySesion()) {
    paint(state.dashboard.imagePreview, `${file.name} · vista previa local (sin API conectada)`);
    return;
  }

  subirImagen(file)
    .then((datos) => {
      state.dashboard.imagenUrl = datos.url;
      const peso = Math.max(1, Math.round((datos.bytes ?? file.size) / 1024));
      const medidas = datos.ancho && datos.alto ? ` · ${datos.ancho}×${datos.alto}` : '';
      const estado = datos.duplicada ? 'ya estaba en el servidor' : 'almacenada en el servidor';
      paint(state.dashboard.imagePreview, `${datos.url.split('/').pop()} · ${peso} KB · ${datos.tipo ?? 'imagen'}${medidas} · ${estado}`);
      showToast('Imagen subida al servidor');
    })
    .catch((error) => {
      clearProductImage();
      showToast(error?.message ?? 'No se pudo subir la imagen.');
    });
};
export const clearProductImage = () => {
  release();
  state.dashboard.imagePreview = null;
  state.dashboard.imageFile = null;
  state.dashboard.imagenUrl = null;
  paint(null);
  const input = document.querySelector('[data-image-input]');
  if (input) input.value = '';
};
