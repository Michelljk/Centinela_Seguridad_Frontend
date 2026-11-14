import { icons } from '../core/data.js';
import { money, escapeHtml } from '../core/utils.js';import { icons } from '../core/data.js';
import { money, escapeHtml } from '../core/utils.js';

export function productCard(p) {
  return `<article class="product-card">
    <button class="product-image" data-view="detail" data-id="${p.id}" aria-label="Ver ${escapeHtml(p.name)}"><img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />${p.tag ? `<span class="product-tag">${escapeHtml(p.tag)}</span>` : ''}</button>
    <div class="product-info"><span class="product-category">${escapeHtml(p.category)}</span><h3 class="product-name">${escapeHtml(p.name)}</h3><div class="product-rating">★ ${p.rating} <span class="muted">(${p.reviews} reseñas)</span></div><div class="row between"><strong class="product-price">${money(p.price)}</strong><button class="product-action" data-action="add" data-id="${p.id}" aria-label="Agregar al carrito">${icons.plus}</button></div></div>
  </article>`;
}