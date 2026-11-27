import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { session } from '../core/session.js';
import { normalizeRole, roles } from '../core/roles.js';
import { escapeHtml } from '../core/utils.js';
import '../styles/layout.css';

const menuIcons = {
  open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};

function setMenu(open) {
  const topbar = document.querySelector('.topbar');
  const toggle = document.querySelector('[data-nav-toggle]');
  if (!topbar || !toggle) return;
  topbar.classList.toggle('nav-open', open);
  document.body.classList.toggle('nav-locked', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  toggle.innerHTML = open ? menuIcons.close : menuIcons.open;
}

document.addEventListener('click', (event) => {
  const toggle = event.target.closest('[data-nav-toggle]');
  if (toggle) {
    setMenu(!document.querySelector('.topbar')?.classList.contains('nav-open'));
    return;
  }
  if (event.target.closest('.nav-backdrop')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 860) setMenu(false);
});

// Solo se muestran los accesos que el rol de la sesión permite ver: un comprador
// no ve "Vender" ni "Admin", y un vendedor no ve "Admin".
const enlacesPanel = (active, rol, conSesion) => {
  const enlaces = [];
  if (rol === roles.seller || rol === roles.admin) {
    enlaces.push(`<button class="nav-link ${active === 'seller' ? 'active' : ''}" data-view="seller">Vender</button>`);
  }
  if (rol === roles.admin) {
    enlaces.push(`<button class="nav-link ${active === 'admin' ? 'active' : ''}" data-view="admin">Admin</button>`);
  }
  // Un visitante no tiene perfil: se le invita a crear cuenta desde el propio botón.
  if (conSesion) {
    enlaces.push(`<button class="nav-link ${active === 'profile' ? 'active' : ''}" data-view="profile">Mi perfil</button>`);
  }
  // Las facturas pertenecen a la cuenta compradora; el administrador las audita todas.
  if (rol === roles.buyer || rol === roles.admin) {
    enlaces.push('<button class="nav-link" data-action="invoice-list">Mis facturas</button>');
  }
  return enlaces.join('');
};

export function header() {
  const active = state.view;
  const rol = normalizeRole(session.user?.role);
  document.body.classList.remove('nav-locked');
  return `<header class="topbar">
    <button class="brand" data-view="home" aria-label="Ir al inicio"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></button>
    <nav class="nav-links" id="main-nav" aria-label="Navegación principal">
      <button class="nav-link ${active === 'home' ? 'active' : ''}" data-view="home">Inicio</button>
      <button class="nav-link ${active === 'catalog' || active === 'detail' ? 'active' : ''}" data-view="catalog">Catálogo</button>
      ${enlacesPanel(active, rol, Boolean(session.user))}
      ${session.user
        ? `<span class="nav-user">${escapeHtml(session.user.name ?? '')}</span><span class="nav-role role-${(rol ?? 'visitante').toLowerCase()}">${escapeHtml(rol ?? 'Visitante')}</span><button class="btn btn-outline nav-login" data-action="logout">Salir</button>`
        : `<button class="btn btn-outline nav-login" data-view="register">Crear cuenta</button><button class="btn btn-primary nav-login" data-view="login">Iniciar sesión</button>`}
    </nav>
    <div class="topbar-actions">
      <button class="icon-button" data-action="search" aria-label="Buscar">${icons.search}</button>
      <button class="icon-button" data-view="cart" aria-label="Carrito">${icons.cart}<span class="cart-badge">${state.cart.length}</span></button>
      ${session.user ? `<button class="btn btn-outline btn-small topbar-login" data-action="logout">Salir</button>` : `<button class="btn btn-primary btn-small topbar-login" data-view="login">Iniciar sesión</button>`}
      <button class="icon-button nav-toggle" data-nav-toggle aria-controls="main-nav" aria-expanded="false" aria-label="Abrir menú">${menuIcons.open}</button>
    </div>
    <div class="nav-backdrop"></div>
  </header>`;
}

export function footer() {
  return `<footer class="footer"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><p style="margin-top:10px">Tecnología que sí te sigue el ritmo.</p></div><div class="footer-links"><span>Ayuda</span><span>Envíos</span><span>Garantías</span><span>Contacto</span></div></footer>`;
}