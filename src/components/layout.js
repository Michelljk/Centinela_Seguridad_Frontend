import { icons } from '../core/data.js';
import { state } from '../core/state.js';

export function header() {
  const active = ['seller', 'admin'].includes(state.view) ? state.view : state.view;
  return `<header class="topbar">
    <button class="brand" data-view="home" aria-label="Ir al inicio"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></button>
    <nav class="nav-links" aria-label="Navegación principal">
      <button class="nav-link ${active === 'home' ? 'active' : ''}" data-view="home">Inicio</button>
      <button class="nav-link ${active === 'catalog' || active === 'detail' ? 'active' : ''}" data-view="catalog">Catálogo</button>
      <button class="nav-link ${active === 'seller' ? 'active' : ''}" data-view="seller">Vender</button>
      <button class="nav-link ${active === 'admin' ? 'active' : ''}" data-view="admin">Admin</button>
    </nav>
    <div class="topbar-actions">
      <button class="icon-button" data-action="search" aria-label="Buscar">${icons.search}</button>
      <button class="icon-button" data-view="cart" aria-label="Carrito">${icons.cart}<span class="cart-badge">${state.cart.length}</span></button>
      <button class="btn btn-primary btn-small" data-view="login">Iniciar sesión</button>
    </div>
  </header>`;
}

export function footer() {
  return `<footer class="footer"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><p style="margin-top:10px">Tecnología que sí te sigue el ritmo.</p></div><div class="footer-links"><span>Ayuda</span><span>Envíos</span><span>Garantías</span><span>Contacto</span></div></footer>`;
}