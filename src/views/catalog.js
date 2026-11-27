import { icons, products } from '../core/data.js';
import { state } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { productCard } from '../components/productCard.js';
import '../styles/catalog.css';

export function catalogView() {
  const categories = ['Todos', 'Laptops', 'Audio', 'Periféricos', 'Monitores', 'Componentes'];
  let filtered = products.filter(p => (state.category === 'Todos' || p.category === state.category) && p.name.toLowerCase().includes(state.search.toLowerCase()));
  if (state.sort === 'price') filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (state.sort === 'rating') filtered = [...filtered].sort((a, b) => Number(b.rating) - Number(a.rating));
  return `<div class="page"><div class="catalog-head"><div><span class="eyebrow">Marketplace tecnológico</span><h1>Encuentra tu próximo equipo.</h1><p style="margin:0">Productos seleccionados para trabajar, crear y jugar mejor.</p></div><div class="search-box">${icons.search}<input id="catalog-search" value="${escapeHtml(state.search)}" placeholder="Busca productos..." /></div></div><div class="catalog-toolbar"><div class="filter-pills">${categories.map(c => `<button class="filter-pill ${state.category === c ? 'active' : ''}" data-category="${c}">${c}</button>`).join('')}</div><select class="sort-select" id="catalog-sort"><option value="recommended" ${state.sort === 'recommended' ? 'selected' : ''}>Ordenar: recomendados</option><option value="price" ${state.sort === 'price' ? 'selected' : ''}>Precio menor</option><option value="rating" ${state.sort === 'rating' ? 'selected' : ''}>Mejor calificación</option></select></div><div class="row between" style="margin-bottom:16px"><span class="muted" style="font-size:12px">${filtered.length} productos encontrados</span><span class="muted" style="font-size:12px">Envío gratis desde $999</span></div><div class="product-grid">${filtered.length ? filtered.map(productCard).join('') : '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">' + icons.search + '</div><h3>No encontramos ese producto</h3><p>Prueba con otra búsqueda o categoría.</p></div>'}</div></div>`;
}