import { icons, products } from '../core/data.js';
import { state } from '../core/state.js';
import { money, escapeHtml } from '../core/utils.js';
import { session } from '../core/session.js';
import { normalizeRole, roles } from '../core/roles.js';
import '../styles/detail.css';

// Ficha del producto: catálogo público + reseñas y reporte servidos por la API.
const estrellas = (valor) => {
  const lleno = Math.round(Number(valor) || 0);
  return '★'.repeat(lleno) + '☆'.repeat(Math.max(0, 5 - lleno));
};

const esDueno = (p) => Boolean(session.user?.id) && Number(p.sellerId) === Number(session.user.id);

const cabeceraResenas = (p, resenas) => {
  const promedio = resenas?.promedio ? resenas.promedio.toFixed(1) : p.rating;
  const total = resenas?.total ?? p.reviews ?? 0;
  return `<div class="rating">${escapeHtml(estrellas(promedio))} ${escapeHtml(String(promedio))}
    <span class="muted">· ${Number(total)} ${Number(total) === 1 ? 'reseña' : 'reseñas'} verificadas</span></div>`;
};

const bloqueResenas = (p) => {
  const dato = state.panel.resenasProducto[Number(p.id)];
  const lista = dato?.lista ?? [];
  const items = lista.length
    ? `<div class="review-list">${lista.map((r) => `<article class="review-item">
        <header><strong>${escapeHtml(r.author)}</strong><span class="muted">${escapeHtml(estrellas(r.rating))} · ${escapeHtml(r.date)}</span></header>
        <p>${escapeHtml(r.comment)}</p>
      </article>`).join('')}</div>`
    : '<p class="muted">Todavía nadie ha reseñado este producto. Sé el primero en compartir tu experiencia.</p>';

  const rol = normalizeRole(session.user?.role);
  const puedeEscribir = Boolean(session.token) && rol !== null && !esDueno(p);
  const aviso = !session.token
    ? '<p class="muted">Inicia sesión para dejar una reseña verificada.</p>'
    : esDueno(p) ? '<p class="muted">No puedes reseñar tu propia publicación.</p>' : '';

  return `<section class="reviews-block">
    <h2>Reseñas de compradores</h2>
    ${items}
    ${aviso}
    ${puedeEscribir ? `<form data-review-form="${p.id}" class="review-form">
      <div class="field">
        <label for="review-rating">Tu calificación</label>
        <select id="review-rating" name="rating">
          ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${estrellas(n)} ${n}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="review-comment">Comentario</label>
        <textarea id="review-comment" name="comment" rows="3" minlength="5" required
          placeholder="¿Cómo te fue con este producto? Mínimo 5 caracteres."></textarea>
      </div>
      <button class="btn btn-primary" type="submit">Publicar reseña</button>
    </form>` : ''}
  </section>`;
};

const bloqueReporte = (p) => {
  if (!session.token) return '';
  if (esDueno(p)) return '';
  return `<details class="report-box">
    <summary>Reportar esta publicación</summary>
    <form data-product-report-form="${p.id}" class="review-form">
      <div class="field">
        <label for="report-reason">Motivo del reporte</label>
        <textarea id="report-reason" name="motivo" rows="3" minlength="10" required
          placeholder="Describe qué está mal con esta publicación (mínimo 10 caracteres)."></textarea>
      </div>
      <button class="btn btn-outline" type="submit">Enviar reporte</button>
      <small class="muted">La administración revisa el reporte y puede pausar la publicación.</small>
    </form>
  </details>`;
};

export function detailView() {
  const p = state.selected;
  const dato = state.panel.resenasProducto[Number(p.id)];
  const galeria = [p.image, products[(Number(p.id) || 0) % products.length]?.image, products[((Number(p.id) || 0) + 1) % products.length]?.image]
    .filter(Boolean);
  return `<div class="page">
    <button class="link-arrow" data-view="catalog" style="margin-bottom:25px">← Volver al catálogo</button>
    <div class="detail-layout">
      <div>
        <div class="detail-main-image"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div>
        <div class="detail-thumbs">${galeria.map((imagen, indice) => `<button class="detail-thumb ${indice === 0 ? 'active' : ''}"><img src="${imagen}" alt="" /></button>`).join('')}</div>
      </div>
      <div class="detail-copy">
        <span class="eyebrow">${escapeHtml(p.category)}</span>
        <h1>${escapeHtml(p.name)}</h1>
        ${cabeceraResenas(p, dato)}
        <div class="detail-price">${money(p.price)}</div>
        ${p.oldPrice ? `<p style="font-size:12px;margin-bottom:0"><s>${money(p.oldPrice)}</s> <span style="color:#149478;font-weight:700">Ahorras ${money(p.oldPrice - p.price)}</span></p>` : ''}
        <p style="margin-top:17px">${escapeHtml(p.description)}</p>
        ${p.specs?.length ? `<div class="specs">${p.specs.map(([a, b]) => `<div class="spec"><small>${a}</small><strong>${b}</strong></div>`).join('')}</div>` : ''}
        <div class="seller-line">
          <span class="avatar">${escapeHtml((p.seller ?? 'T').slice(0, 1))}</span>
          <span>Vendido por <strong>${escapeHtml(p.seller)}</strong><br>
          <span class="muted">Vendedor verificado · Stock: ${Number(p.stock)} unidades</span></span>
        </div>
        <div class="detail-actions">
          <span class="qty"><button data-action="qty-minus">−</button><strong>1</strong><button data-action="qty-plus">+</button></span>
          <button class="btn btn-primary" data-action="add-detail">Agregar al carrito ${icons.cart}</button>
        </div>
        ${bloqueReporte(p)}
      </div>
    </div>
    ${bloqueResenas(p)}
  </div>`;
}
