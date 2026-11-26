import { state } from './state.js';
import { session } from './session.js';
import { render } from './router.js';
import { showToast } from './utils.js';
import { findProduct } from './data.js';
import { cargarResenasProducto, publicarResena, reportarPublicacion } from './dashboard-api.js';

// Interacciones de la ficha del producto que también escriben en la API:
// reseñas de compradores y reportes de publicaciones.

const valor = (form, campo) => String(new FormData(form).get(campo) ?? '').trim();

document.addEventListener('submit', async (event) => {
  const formResena = event.target.closest('form[data-review-form]');
  const formReporte = event.target.closest('form[data-product-report-form]');
  if (!formResena && !formReporte) return;
  event.preventDefault();
  if (!session.token) {
    showToast('Inicia sesión para continuar.');
    return;
  }

  try {
    if (formResena) {
      const id = Number(formResena.dataset.reviewForm);
      const estrellas = Number(valor(formResena, 'rating'));
      const comentario = valor(formResena, 'comment');
      if (estrellas < 1 || estrellas > 5) {
        showToast('Elige una calificación de 1 a 5 estrellas.');
        return;
      }
      if (comentario.length < 5) {
        showToast('El comentario debe tener al menos 5 caracteres.');
        return;
      }
      await publicarResena(id, { estrellas, comentario });
      await cargarResenasProducto(id);
      showToast('Gracias: tu reseña ya es pública.');
    } else {
      const id = Number(formReporte.dataset.productReportForm);
      const producto = findProduct(id) ?? state.selected;
      const motivo = valor(formReporte, 'motivo');
      if (motivo.length < 10) {
        showToast('Describe el motivo con al menos 10 caracteres.');
        return;
      }
      await reportarPublicacion({ tipo: 'producto', referencia: id, motivo });
      formReporte.reset();
      const detalle = formReporte.closest('details');
      if (detalle) detalle.open = false;
      showToast('Reporte enviado. La administración lo revisará.');
    }
    render();
  } catch (error) {
    showToast(error?.message ?? 'No se pudo completar la acción.');
  }
});
