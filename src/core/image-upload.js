import { state } from './state.js';
import { showToast } from './utils.js';
import { subirImagen, haySesion } from './dashboard-api.js';

const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ACCEPTED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2400;
const JPEG_QUALITIES = [0.88, 0.78, 0.68];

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
  if (state.dashboard.imagePreview?.startsWith('blob:')) {
    URL.revokeObjectURL(state.dashboard.imagePreview);
  }
};

const extensionOf = (name = '') => {
  const match = String(name).toLowerCase().match(/\.[^.]+$/);
  return match?.[0] ?? '';
};

const decodeImage = async (file) => {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      image: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close?.(),
    };
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('No se pudo decodificar la imagen.'));
      element.src = url;
    });
    return {
      image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => {},
    };
  } finally {
    URL.revokeObjectURL(url);
  }
};

const canvasToJpeg = (canvas, quality) => new Promise((resolve, reject) => {
  canvas.toBlob(
    (blob) => blob ? resolve(blob) : reject(new Error('El navegador no pudo preparar la imagen.')),
    'image/jpeg',
    quality,
  );
});

// Re-encode in the browser so the API receives a standard JPEG instead of
// browser/vendor-specific PNG or WebP variants that may confuse metadata readers.
const normalizeImage = async (file) => {
  const decoded = await decodeImage(file);
  try {
    if (!decoded.width || !decoded.height) {
      throw new Error('La imagen no tiene dimensiones válidas.');
    }

    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(decoded.width, decoded.height));
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('El navegador no pudo preparar la imagen.');

    // White background avoids turning transparent product images black in JPEG.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(decoded.image, 0, 0, width, height);

    let jpeg;
    for (const quality of JPEG_QUALITIES) {
      jpeg = await canvasToJpeg(canvas, quality);
      if (jpeg.size <= MAX_SIZE_BYTES) break;
    }
    if (!jpeg || jpeg.size > MAX_SIZE_BYTES) {
      throw new Error('La imagen optimizada supera 5 MB. Prueba con una imagen de menor resolución.');
    }

    const baseName = String(file.name || 'producto').replace(/\.[^.]+$/, '') || 'producto';
    return new File([jpeg], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  } finally {
    decoded.close();
  }
};

// Both seller and administrator product forms use this shared upload handler.
export const readProductImage = async (file) => {
  if (!file) return;

  const extension = extensionOf(file.name);
  const recognizedType = ACCEPTED_TYPES.has(file.type) || ACCEPTED_EXTENSIONS.has(extension);
  if (!recognizedType) {
    showToast('Usa una imagen PNG, JPG o WebP. Si es HEIC/AVIF, guárdala primero como JPG.');
    return;
  }
  if (file.size > MAX_SIZE_BYTES) {
    showToast('La imagen original debe pesar 5 MB o menos.');
    return;
  }

  let normalized;
  try {
    normalized = await normalizeImage(file);
  } catch (error) {
    showToast(error?.message || 'No se pudo leer la imagen. Ábrela y vuelve a guardarla como JPG, PNG o WebP.');
    return;
  }

  release();
  state.dashboard.imageFile = normalized;
  state.dashboard.imagenUrl = null;
  state.dashboard.imagePreview = URL.createObjectURL(normalized);
  const sizeKb = Math.max(1, Math.round(normalized.size / 1024));
  paint(state.dashboard.imagePreview, `${normalized.name} · ${sizeKb} KB · preparando subida…`);

  if (!haySesion()) {
    paint(state.dashboard.imagePreview, `${normalized.name} · vista previa local (sin sesión/API)`);
    return;
  }

  try {
    const datos = await subirImagen(normalized);
    state.dashboard.imagenUrl = datos.url;
    const peso = Math.max(1, Math.round((datos.bytes ?? normalized.size) / 1024));
    const medidas = datos.ancho && datos.alto ? ` · ${datos.ancho}×${datos.alto}` : '';
    const estado = datos.duplicada ? 'ya estaba en el servidor' : 'guardada en el servidor';
    paint(state.dashboard.imagePreview, `${datos.url.split('/').pop()} · ${peso} KB · ${datos.tipo ?? 'imagen'}${medidas} · ${estado}`);
    showToast('Imagen optimizada y subida al servidor');
  } catch (error) {
    clearProductImage();
    showToast(error?.message ?? 'No se pudo subir la imagen.');
  }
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
