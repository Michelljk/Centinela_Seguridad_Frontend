import './styles.css';
import { jsPDF } from 'jspdf';

const icons = {
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 4h2l2.7 11.2a2 2 0 0 0 2 1.5h7.9a2 2 0 0 0 1.9-1.4L21 8H6"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.6-3.2 3.1-5 7-5s6.4 1.8 7 5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
  package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.5 7.5 4 7.5-4M12 12v9"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h11v11H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v5H5a1 1 0 0 1-1-1v-4ZM20 15h-3v5h2a1 1 0 0 0 1-1v-4Z"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M6 14h8M16 14h2"/></svg>',
  laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="14" rx="1"/><path d="M2 20h20l-2-3H4l-2 3Z"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3.4 13.4a2 2 0 0 1 0-2.8L10.6 3H17l4 4v3.4a2 2 0 0 1-.4 1Z"/><circle cx="15.5" cy="8.5" r="1"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h17"/><path d="m7 15 3-4 3 2 5-7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>'
};

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=84`;
const products = [
  { id: 1, name: 'MacBook Air M3', category: 'Laptops', price: 24999, oldPrice: 26999, rating: '4.9', reviews: 86, stock: 12, seller: 'Nexo Digital', image: img('photo-1496181133206-80ce9b88a853'), tag: 'Más vendido', description: 'Potencia silenciosa y batería para todo el día en un diseño ligero que cabe en cualquier mochila.', specs: [['Procesador', 'Apple M3'], ['Memoria', '16 GB RAM'], ['Almacenamiento', '512 GB SSD'], ['Pantalla', '13.6” Retina']] },
  { id: 2, name: 'Sony WH-1000XM5', category: 'Audio', price: 6999, oldPrice: 7999, rating: '4.8', reviews: 124, stock: 8, seller: 'Audio Lab', image: img('photo-1505740420928-5e560c06d30e'), tag: 'Oferta', description: 'Cancelación de ruido líder para escuchar tus playlists con detalle y comodidad.', specs: [['Conectividad', 'Bluetooth 5.2'], ['Batería', '30 horas'], ['Micrófonos', '8 integrados'], ['Carga', 'USB-C']] },
  { id: 3, name: 'Keychron K2 Pro', category: 'Periféricos', price: 2399, oldPrice: null, rating: '4.7', reviews: 52, stock: 24, seller: 'Nexo Digital', image: img('photo-1587829741301-dc798b83add3'), tag: 'Nuevo', description: 'Teclado mecánico compacto con switches hot-swap y conexión multidispositivo.', specs: [['Formato', '75%'], ['Switches', 'Mecánicos'], ['Conexión', 'Bluetooth / USB-C'], ['Batería', '4000 mAh']] },
  { id: 4, name: 'LG UltraGear 27”', category: 'Monitores', price: 8299, oldPrice: null, rating: '4.6', reviews: 38, stock: 6, seller: 'Pixel Store', image: img('photo-1527443224154-c4a3942d3acf'), tag: null, description: 'Monitor gaming QHD con refresco de 165 Hz y colores vivos para crear o competir.', specs: [['Resolución', '2560 × 1440'], ['Refresco', '165 Hz'], ['Panel', 'IPS'], ['Respuesta', '1 ms']] },
  { id: 5, name: 'GeForce RTX 4070 Super', category: 'Componentes', price: 13999, oldPrice: null, rating: '4.9', reviews: 21, stock: 4, seller: 'PC Forge', image: img('photo-1591488320449-011701bb6704'), tag: 'Top ventas', description: 'Gráficos de nueva generación para gaming en 1440p y creación de contenido.', specs: [['Memoria', '12 GB GDDR6X'], ['Interfaz', 'PCIe 4.0'], ['Ray tracing', '3ª generación'], ['Garantía', '36 meses']] },
  { id: 6, name: 'Logitech MX Master 3S', category: 'Periféricos', price: 1899, oldPrice: null, rating: '4.8', reviews: 67, stock: 16, seller: 'Nexo Digital', image: img('photo-1527814050087-3793815479db'), tag: null, description: 'Precisión, ergonomía y flujo de trabajo sin límites para tu escritorio.', specs: [['Sensor', '8000 DPI'], ['Conexión', 'Bluetooth / USB'], ['Botones', '7 personalizables'], ['Batería', '70 días']] }
];

const state = { view: 'home', selected: products[0], category: 'Todos', search: '', sort: 'recommended', cart: [products[1], products[2]], qty: { 2: 1, 3: 2 }, modal: null, adminTab: 'users', openMenu: null, salesRange: '7' };
const validViews = ['home', 'login', 'register', 'forgot-password', 'catalog', 'detail', 'edit-product', 'cart', 'invoice', 'seller', 'admin', 'report-review'];
const initialHashView = window.location.hash.replace('#/', '');
if (validViews.includes(initialHashView)) state.view = initialHashView;
const money = (value) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[c]));

function setView(view, data = {}) {
  state.view = view;
  Object.assign(state, data);
  window.history.replaceState({}, '', `#/${view}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function header() {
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

function footer() {
  return `<footer class="footer"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><p style="margin-top:10px">Tecnología que sí te sigue el ritmo.</p></div><div class="footer-links"><span>Ayuda</span><span>Envíos</span><span>Garantías</span><span>Contacto</span></div></footer>`;
}

function productCard(p) {
  return `<article class="product-card">
    <button class="product-image" data-view="detail" data-id="${p.id}" aria-label="Ver ${escapeHtml(p.name)}"><img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />${p.tag ? `<span class="product-tag">${escapeHtml(p.tag)}</span>` : ''}</button>
    <div class="product-info"><span class="product-category">${escapeHtml(p.category)}</span><h3 class="product-name">${escapeHtml(p.name)}</h3><div class="product-rating">★ ${p.rating} <span class="muted">(${p.reviews} reseñas)</span></div><div class="row between"><strong class="product-price">${money(p.price)}</strong><button class="product-action" data-action="add" data-id="${p.id}" aria-label="Agregar al carrito">${icons.plus}</button></div></div>
  </article>`;
}

function homeView() {
  return `<div class="page"><section class="hero"><div class="hero-copy"><span class="eyebrow">Tu próximo upgrade empieza aquí</span><h1>La tecnología que mueve tus ideas.</h1><p>Encuentra equipos, accesorios y componentes seleccionados por expertos, con vendedores verificados y entrega segura.</p><div class="hero-actions"><button class="btn btn-primary" data-view="catalog">Explorar catálogo ${icons.arrow}</button><button class="btn btn-outline" data-view="register">Crear cuenta</button></div></div><div class="hero-art"><div class="hero-laptop"></div><div class="hero-orb"></div></div></section>
    <section class="section"><div class="section-head"><div><span class="eyebrow">Compra por categoría</span><h2>Todo lo que necesitas para crear.</h2></div><button class="link-arrow" data-view="catalog">Ver todas ${icons.arrow}</button></div><div class="category-row">${[['laptop','Laptops'],['headphones','Audio'],['keyboard','Periféricos'],['monitor','Monitores'],['package','Componentes']].map(([icon, name], i) => `<button class="category-chip ${i === 0 ? 'active' : ''}" data-category="${name}"><span class="category-icon">${icons[icon]}</span>${name}</button>`).join('')}</div></section>
    <section class="section"><div class="section-head"><div><span class="eyebrow">Selección TechMarket</span><h2>Lo que todos están mirando.</h2></div><button class="link-arrow" data-view="catalog">Ver catálogo ${icons.arrow}</button></div><div class="product-grid">${products.slice(0, 4).map(productCard).join('')}</div></section>
    <section class="section trust-strip"><div class="trust-item"><span class="trust-icon">${icons.shield}</span><div><strong>Vendedores verificados</strong><span>Compra con confianza y soporte real.</span></div></div><div class="trust-item"><span class="trust-icon">${icons.truck}</span><div><strong>Envíos protegidos</strong><span>Seguimiento desde tu cuenta.</span></div></div><div class="trust-item"><span class="trust-icon">${icons.package}</span><div><strong>Garantía de 30 días</strong><span>Tu compra, sin complicaciones.</span></div></div></section>
  </div>`;
}

function authView(register = false) {
  return `<div class="page auth-layout"><section class="auth-card"><div class="brand" style="margin-bottom:28px"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><span class="eyebrow">${register ? 'Únete a la comunidad' : 'Acceso a tu cuenta'}</span><h2>${register ? 'Crea tu cuenta.' : 'Qué bueno verte.'}</h2><p class="muted">${register ? 'Compra, guarda favoritos y sigue tus pedidos en un solo lugar.' : 'Ingresa para continuar con tu cuenta de TechMarket.'}</p>${register ? '<div class="form-row"><div class="field"><label>Nombre</label><input placeholder="Alex" /></div><div class="field"><label>Apellidos</label><input placeholder="García" /></div></div>' : ''}<div class="field"><label>Correo electrónico</label><input type="email" placeholder="tu@correo.com" /></div><div class="field"><label>Contraseña</label><input type="password" placeholder="••••••••" /></div>${register ? '<div class="field"><label>¿Cómo quieres usar TechMarket?</label><select><option>Comprar productos</option><option>Vender productos</option></select></div>' : '<label class="check"><input type="checkbox" /> Recordarme en este dispositivo <button class="text-button" data-view="forgot-password">¿Olvidaste tu contraseña?</button></label>'}<button class="btn btn-primary auth-submit" data-action="login">${register ? 'Crear cuenta' : 'Iniciar sesión'}</button><p class="auth-foot">${register ? '¿Ya tienes una cuenta?' : '¿Todavía no tienes cuenta?'} <button class="link-arrow" data-view="${register ? 'login' : 'register'}">${register ? 'Inicia sesión' : 'Regístrate aquí'}</button></p></section></div>`;
}

function forgotPasswordView() {
  return `<div class="page auth-layout"><section class="auth-card"><div class="brand" style="margin-bottom:28px"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><span class="eyebrow">Recuperar acceso</span><h2>Cambia tu contraseña.</h2><p class="muted">Escribe tu correo y define una nueva contraseña para recuperar tu cuenta.</p><div class="field"><label>Correo electrónico</label><input type="email" placeholder="tu@correo.com" /></div><div class="field"><label>Nueva contraseña</label><input type="password" placeholder="Mínimo 8 caracteres" /></div><div class="field"><label>Confirmar contraseña</label><input type="password" placeholder="Repite tu contraseña" /></div><button class="btn btn-primary auth-submit" data-action="reset-password">Actualizar contraseña</button><p class="auth-foot"><button class="link-arrow" data-view="login">Volver a iniciar sesión</button></p></section></div>`;
}

function catalogView() {
  const categories = ['Todos', 'Laptops', 'Audio', 'Periféricos', 'Monitores', 'Componentes'];
  let filtered = products.filter(p => (state.category === 'Todos' || p.category === state.category) && p.name.toLowerCase().includes(state.search.toLowerCase()));
  if (state.sort === 'price') filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (state.sort === 'rating') filtered = [...filtered].sort((a, b) => Number(b.rating) - Number(a.rating));
  return `<div class="page"><div class="catalog-head"><div><span class="eyebrow">Marketplace tecnológico</span><h1>Encuentra tu próximo equipo.</h1><p style="margin:0">Productos seleccionados para trabajar, crear y jugar mejor.</p></div><div class="search-box">${icons.search}<input id="catalog-search" value="${escapeHtml(state.search)}" placeholder="Busca productos..." /></div></div><div class="catalog-toolbar"><div class="filter-pills">${categories.map(c => `<button class="filter-pill ${state.category === c ? 'active' : ''}" data-category="${c}">${c}</button>`).join('')}</div><select class="sort-select" id="catalog-sort"><option value="recommended" ${state.sort === 'recommended' ? 'selected' : ''}>Ordenar: recomendados</option><option value="price" ${state.sort === 'price' ? 'selected' : ''}>Precio menor</option><option value="rating" ${state.sort === 'rating' ? 'selected' : ''}>Mejor calificación</option></select></div><div class="row between" style="margin-bottom:16px"><span class="muted" style="font-size:12px">${filtered.length} productos encontrados</span><span class="muted" style="font-size:12px">Envío gratis desde $999</span></div><div class="product-grid">${filtered.length ? filtered.map(productCard).join('') : '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">' + icons.search + '</div><h3>No encontramos ese producto</h3><p>Prueba con otra búsqueda o categoría.</p></div>'}</div></div>`;
}

function detailView() {
  const p = state.selected;
  return `<div class="page"><button class="link-arrow" data-view="catalog" style="margin-bottom:25px">← Volver al catálogo</button><div class="detail-layout"><div><div class="detail-main-image"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div><div class="detail-thumbs"><button class="detail-thumb active"><img src="${p.image}" alt="" /></button><button class="detail-thumb"><img src="${products[(p.id) % products.length].image}" alt="" /></button><button class="detail-thumb"><img src="${products[(p.id + 1) % products.length].image}" alt="" /></button></div></div><div class="detail-copy"><span class="eyebrow">${escapeHtml(p.category)}</span><h1>${escapeHtml(p.name)}</h1><div class="rating">★ ${p.rating} <span class="muted">· ${p.reviews} reseñas verificadas</span></div><div class="detail-price">${money(p.price)}</div>${p.oldPrice ? `<p style="font-size:12px;margin-bottom:0"><s>${money(p.oldPrice)}</s> <span style="color:#149478;font-weight:700">Ahorras ${money(p.oldPrice - p.price)}</span></p>` : ''}<p style="margin-top:17px">${escapeHtml(p.description)}</p><div class="specs">${p.specs.map(([a,b]) => `<div class="spec"><small>${a}</small><strong>${b}</strong></div>`).join('')}</div><div class="seller-line"><span class="avatar">${p.seller.slice(0,1)}</span><span>Vendido por <strong>${escapeHtml(p.seller)}</strong><br><span class="muted">Vendedor verificado · Stock: ${p.stock} unidades</span></span></div><div><span class="qty"><button data-action="qty-minus">−</button><strong>1</strong><button data-action="qty-plus">+</button></span><button class="btn btn-primary" data-action="add-detail">Agregar al carrito ${icons.cart}</button></div></div></div></div>`;
}

function cartTotals() {
  const subtotal = state.cart.reduce((sum, p) => sum + p.price * (state.qty[p.id] || 1), 0);
  const shipping = subtotal > 999 ? 0 : 149;
  return { subtotal, shipping, total: subtotal + shipping };
}

function cartView() {
  const totals = cartTotals();
  return `<div class="page"><div style="margin-bottom:28px"><span class="eyebrow">Tu selección</span><h1 style="font-size:42px;margin:9px 0">Carrito de compra.</h1><p style="margin:0">Revisa tus productos antes de confirmar el pedido.</p></div>${state.cart.length ? `<div class="cart-layout"><section class="panel panel-pad"><div class="row between" style="margin-bottom:10px"><h3 style="margin:0">Productos <span class="muted" style="font-size:12px;font-family:'DM Sans'">(${state.cart.length})</span></h3><button class="link-arrow" data-view="catalog">Seguir comprando</button></div>${state.cart.map(p => `<div class="cart-item"><div class="cart-thumb"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div><div><div class="cart-name">${escapeHtml(p.name)}</div><div class="cart-meta">${escapeHtml(p.category)} · ${escapeHtml(p.seller)}</div><div class="qty" style="margin-top:9px"><button data-action="cart-minus" data-id="${p.id}">−</button><strong>${state.qty[p.id] || 1}</strong><button data-action="cart-plus" data-id="${p.id}">+</button></div></div><div class="cart-price"><div>${money(p.price * (state.qty[p.id] || 1))}</div><button class="link-arrow" data-action="remove" data-id="${p.id}" style="font-size:10px;margin-top:12px;color:#c05a57">${icons.trash} Eliminar</button></div></div>`).join('')}</section><aside class="panel panel-pad order-summary"><h3>Resumen del pedido</h3><div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div><div class="summary-row"><span>Envío</span><strong>${totals.shipping ? money(totals.shipping) : 'Gratis'}</strong></div><div class="summary-row"><span>Descuento</span><strong style="color:#15967d">− ${money(0)}</strong></div><div class="summary-row total"><span>Total</span><span>${money(totals.total)}</span></div><button class="btn btn-primary checkout-button" data-view="invoice">Continuar compra</button><p style="font-size:11px;text-align:center;margin:14px 0 0">El proceso de compra validará stock y generará tu factura.</p></aside></div>` : `<section class="panel empty-state"><div class="empty-icon">${icons.cart}</div><h3>Tu carrito está vacío</h3><p>Explora el catálogo y agrega algo que te inspire.</p><button class="btn btn-primary" data-view="catalog">Explorar productos</button></section>`}</div>`;
}

function invoiceView() {
  const totals = cartTotals();
  return `<div class="page invoice-page"><div class="invoice-toolbar"><div><span class="eyebrow">Compra confirmada</span><h1 style="font-size:40px;margin:9px 0">Tu factura está lista.</h1><p style="margin:0">Consulta, imprime o guarda tu comprobante.</p></div><div class="invoice-toolbar-actions"><button class="btn btn-outline btn-small" data-action="print-invoice">${icons.print} Imprimir factura</button><button class="btn btn-teal btn-small" data-action="download-pdf">${icons.check} Guardar como PDF</button></div></div><section class="panel invoice" id="invoice-document"><div class="invoice-head"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><div class="invoice-number" style="margin-top:12px">Marketplace de tecnología</div></div><div style="text-align:right"><strong>FACTURA</strong><div class="invoice-number" style="margin-top:7px">TM-2026-00842</div><div class="invoice-number">09 nov 2026</div></div></div><div class="invoice-meta"><div><span class="eyebrow" style="font-size:9px">Facturado a</span><p><strong>Alex García</strong><br>alex@correo.com<br>Ciudad de México</p></div><div><span class="eyebrow" style="font-size:9px">Método de entrega</span><p><strong>Envío estándar</strong><br>Entrega estimada: 12 nov 2026<br>Pago: tarjeta terminación 2048</p></div></div><table class="invoice-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Total</th></tr></thead><tbody>${state.cart.map(p => `<tr><td><strong>${escapeHtml(p.name)}</strong><br><span class="muted">${escapeHtml(p.category)}</span></td><td>${state.qty[p.id] || 1}</td><td>${money(p.price)}</td><td>${money(p.price * (state.qty[p.id] || 1))}</td></tr>`).join('')}</tbody></table><div class="invoice-total"><div class="invoice-total-box"><div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div><div class="summary-row"><span>Envío</span><strong>${totals.shipping ? money(totals.shipping) : 'Gratis'}</strong></div><div class="summary-row total"><span>Total pagado</span><span>${money(totals.total)}</span></div></div></div></section><div class="invoice-actions"><button class="btn btn-outline btn-small" data-view="catalog">Seguir comprando</button><button class="btn btn-teal btn-small" data-action="toast">${icons.check} Pedido confirmado</button></div></div>`;
}

function sellerView() {
  const chartData = { '7': [['Lun', 48], ['Mar', 70], ['Mié', 56], ['Jue', 84], ['Vie', 64], ['Sáb', 93], ['Dom', 74]], '30': [['S1', 54], ['S2', 68], ['S3', 61], ['S4', 86], ['S5', 74], ['S6', 92]], quarter: [['Ene', 58], ['Feb', 72], ['Mar', 66], ['Abr', 88], ['May', 78], ['Jun', 94]], year: [['2023', 55], ['2024', 70], ['2025', 82], ['2026', 96]] }[state.salesRange] || [];
  return `<div class="page"><div class="dashboard-title"><div><span class="eyebrow">Espacio de trabajo</span><h1>Hola, Nexo Digital.</h1><p style="margin:0">Aquí tienes una vista rápida de tu operación.</p></div><div class="row gap-12"><span class="role-chip">${icons.tag} Panel de vendedor</span><button class="btn btn-primary btn-small" data-action="new-product">${icons.plus} Nuevo producto</button></div></div><div class="stats-grid"><div class="stat-card"><div class="stat-top"><span>Ventas del mes</span><span class="stat-icon">${icons.chart}</span></div><div class="stat-value">$48,290</div><span class="stat-trend">↑ 18.4% vs. mes pasado</span></div><div class="stat-card"><div class="stat-top"><span>Pedidos</span><span class="stat-icon">${icons.package}</span></div><div class="stat-value">126</div><span class="stat-trend">↑ 12 nuevos esta semana</span></div><div class="stat-card"><div class="stat-top"><span>Productos activos</span><span class="stat-icon">${icons.tag}</span></div><div class="stat-value">24</div><span class="stat-trend">3 por debajo de stock</span></div><div class="stat-card"><div class="stat-top"><span>Calificación</span><span class="stat-icon">★</span></div><div class="stat-value">4.8/5</div><span class="stat-trend">↑ 0.2 este mes</span></div></div><div class="dashboard-grid"><section class="panel panel-pad"><div class="panel-title"><h3>Rendimiento de ventas</h3><select class="sort-select" id="seller-range"><option value="7" ${state.salesRange === '7' ? 'selected' : ''}>Últimos 7 días</option><option value="30" ${state.salesRange === '30' ? 'selected' : ''}>Últimos 30 días</option><option value="quarter" ${state.salesRange === 'quarter' ? 'selected' : ''}>Este trimestre</option><option value="year" ${state.salesRange === 'year' ? 'selected' : ''}>Este año</option></select></div><div class="bar-chart">${chartData.map(([day, height], i) => `<div class="bar-col"><div class="bar ${i === 5 ? 'highlight' : ''}" style="height:${height}%"></div><span>${day}</span></div>`).join('')}</div></section><section class="panel panel-pad"><div class="panel-title"><h3>Ventas recientes</h3><button class="link-arrow" data-action="toast">Ver todas</button></div><div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table"><thead><tr><th>Producto</th><th>Estado</th><th>Total</th></tr></thead><tbody>${products.slice(0, 3).map((p, i) => `<tr><td><div class="mini-product"><div class="mini-thumb"><img src="${p.image}" alt="" /></div><div><strong>${p.name}</strong><span>#TM-00${842-i}</span></div></div></td><td><span class="status ${i === 2 ? 'orange' : 'green'}">${i === 2 ? 'En camino' : 'Completado'}</span></td><td>${money(p.price)}</td></tr>`).join('')}</tbody></table></div></section></div><section class="panel panel-pad" style="margin-top:20px"><div class="panel-title"><h3>Mis productos</h3><button class="link-arrow" data-action="new-product">Gestionar catálogo</button></div><div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table"><thead><tr><th>Producto</th><th>Stock</th><th>Precio</th><th>Estado</th><th></th></tr></thead><tbody>${products.slice(0, 4).map((p, i) => `<tr><td><div class="mini-product"><div class="mini-thumb"><img src="${p.image}" alt="" /></div><div><strong>${p.name}</strong><span>${p.category}</span></div></div></td><td>${p.stock}</td><td>${money(p.price)}</td><td><span class="status ${p.stock < 6 ? 'orange' : 'green'}">${p.stock < 6 ? 'Stock bajo' : 'Activo'}</span></td><td><div class="menu-anchor"><button class="icon-button table-action" data-action="toggle-menu" data-menu="seller-${p.id}" aria-label="Más acciones">${icons.more}</button>${state.openMenu === `seller-${p.id}` ? `<div class="action-menu"><button data-action="edit-product" data-id="${p.id}">Editar producto</button><button data-action="view-product" data-id="${p.id}">Ver publicación</button><button class="danger-action" data-action="toast">Desactivar</button></div>` : ''}</div></td></tr>`).join('')}</tbody></table></div></section></div>`;
}

function adminUsersTable() {
  const users = [['Alex García', 'Comprador', 'Hoy, 10:42', 'Activo'], ['Nexo Digital', 'Vendedor', 'Ayer, 18:20', 'Activo'], ['María López', 'Vendedor', '08 nov, 12:04', 'Pendiente'], ['Carlos Ruiz', 'Comprador', '07 nov, 09:15', 'Activo']];
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Usuario</th><th>Rol</th><th>Registro</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${users.map((u, i) => `<tr><td><div class="mini-product"><span class="avatar">${u[0].slice(0, 1)}</span><div><strong>${u[0]}</strong><span>${u[0].toLowerCase().replace(' ', '_')}@correo.com</span></div></div></td><td><span class="role-chip" style="font-size:10px;padding:5px 8px">${u[1]}</span></td><td>${u[2]}</td><td><span class="status ${u[3] === 'Pendiente' ? 'orange' : 'green'}">${u[3]}</span></td><td><div class="menu-anchor"><button class="icon-button table-action" data-action="toggle-menu" data-menu="user-${i}" aria-label="Acciones de ${u[0]}">${icons.more}</button>${state.openMenu === `user-${i}` ? `<div class="action-menu"><button data-action="toast">Ver perfil</button><button data-action="toast">Cambiar rol</button><button class="danger-action" data-action="toast">Desactivar usuario</button></div>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
}

function adminProductsTable() {
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Producto</th><th>Vendedor</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${products.map((p, i) => `<tr><td><div class="mini-product"><div class="mini-thumb"><img src="${p.image}" alt="" /></div><div><strong>${p.name}</strong><span>${p.category}</span></div></div></td><td>${p.seller}</td><td>${money(p.price)}</td><td><span class="status green">Publicado</span></td><td><div class="menu-anchor"><button class="icon-button table-action" data-action="toggle-menu" data-menu="admin-product-${i}" aria-label="Acciones de ${p.name}">${icons.more}</button>${state.openMenu === `admin-product-${i}` ? `<div class="action-menu"><button data-action="edit-product" data-id="${p.id}">Editar producto</button><button data-action="view-product" data-id="${p.id}">Ver publicación</button><button class="danger-action" data-action="toast">Retirar publicación</button></div>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
}

function adminSalesTable() {
  const sales = [['TM-2026-00842', 'Alex García', 'Sony WH-1000XM5', '$6,999', 'Completada'], ['TM-2026-00841', 'Carlos Ruiz', 'MacBook Air M3', '$24,999', 'En camino'], ['TM-2026-00840', 'María López', 'LG UltraGear 27”', '$8,299', 'Pendiente']];
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Pedido</th><th>Comprador</th><th>Producto</th><th>Total</th><th>Estado</th></tr></thead><tbody>${sales.map(sale => `<tr><td><strong>${sale[0]}</strong></td><td>${sale[1]}</td><td>${sale[2]}</td><td>${sale[3]}</td><td><span class="status ${sale[4] === 'Completada' ? 'green' : 'orange'}">${sale[4]}</span></td></tr>`).join('')}</tbody></table></div>`;
}

function adminReportsTable() {
  const reports = [['Publicación #1248', 'Imagen no coincide', 'Nexo Digital', 'Abierto'], ['Usuario #0842', 'Actividad inusual', 'Sistema', 'En revisión'], ['Publicación #1170', 'Producto duplicado', 'María López', 'Resuelto']];
  return `<div class="table-wrap dashboard-table-wrap"><table class="data-table dashboard-table admin-table"><thead><tr><th>Elemento</th><th>Motivo</th><th>Reportado por</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${reports.map((r, i) => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td><td><span class="status ${r[3] === 'Resuelto' ? 'green' : 'orange'}">${r[3]}</span></td><td><button class="btn btn-outline btn-small" data-action="review-report">Revisar</button></td></tr>`).join('')}</tbody></table></div>`;
}

function adminView() {
  const tabs = { users: ['Usuarios', 'Gestiona accesos y roles del sistema', adminUsersTable()], products: ['Productos', 'Revisa publicaciones y vendedores', adminProductsTable()], sales: ['Ventas', 'Consulta pedidos y estados de entrega', adminSalesTable()], reports: ['Reportes', 'Atiende incidencias del marketplace', adminReportsTable()] };
  const [title, subtitle, content] = tabs[state.adminTab] || tabs.users;
  return `<div class="page"><div class="dashboard-title"><div><span class="eyebrow">Control del marketplace</span><h1>Panel de administración.</h1><p style="margin:0">Supervisa la actividad y mantén la tienda en orden.</p></div><span class="role-chip">${icons.shield} Administrador</span></div><div class="stats-grid"><div class="stat-card"><div class="stat-top"><span>Ingresos totales</span><span class="stat-icon">$</span></div><div class="stat-value">$284.6k</div><span class="stat-trend">↑ 24.8% este mes</span></div><div class="stat-card"><div class="stat-top"><span>Usuarios registrados</span><span class="stat-icon">${icons.user}</span></div><div class="stat-value">3,842</div><span class="stat-trend">↑ 148 esta semana</span></div><div class="stat-card"><div class="stat-top"><span>Publicaciones</span><span class="stat-icon">${icons.package}</span></div><div class="stat-value">1,268</div><span class="stat-trend">1,102 activas</span></div><div class="stat-card"><div class="stat-top"><span>Reportes abiertos</span><span class="stat-icon" style="background:#fff3e8;color:#bb7124">!</span></div><div class="stat-value">12</div><span style="color:#bb7124;font-size:11px;font-weight:700">Requieren revisión</span></div></div><section class="panel panel-pad admin-panel" style="margin-top:20px"><div class="admin-tabs">${[['users', 'Usuarios'], ['products', 'Productos'], ['sales', 'Ventas'], ['reports', 'Reportes']].map(([key, label]) => `<button class="admin-tab ${state.adminTab === key ? 'active' : ''}" data-admin-tab="${key}">${label}</button>`).join('')}</div><div class="panel-title"><div><h3>${title}</h3><span class="muted" style="font-size:11px">${subtitle}</span></div><button class="btn btn-outline btn-small" data-action="export-csv">${state.adminTab === 'reports' ? 'Exportar reporte CSV' : 'Exportar CSV'}</button></div>${content}</section></div>`;
}

function editProductView() {
  const p = state.selected || products[0];
  return `<div class="page"><button class="link-arrow" data-view="${state.view === 'edit-product' ? (state.adminTab === 'products' ? 'admin' : 'seller') : 'seller'}" style="margin-bottom:25px">← Volver al panel</button><div class="form-page-head"><span class="eyebrow">${state.adminTab === 'products' ? 'Administración de productos' : 'Catálogo del vendedor'}</span><h1>Editar producto.</h1><p>Actualiza la información de <strong>${escapeHtml(p.name)}</strong> y guarda los cambios del catálogo.</p></div><section class="panel panel-pad product-edit-card"><div class="form-row"><div class="field"><label>Nombre del producto</label><input value="${escapeHtml(p.name)}" /></div><div class="field"><label>Categoría</label><select><option>${escapeHtml(p.category)}</option><option>Laptops</option><option>Audio</option><option>Periféricos</option><option>Monitores</option><option>Componentes</option></select></div></div><div class="form-row"><div class="field"><label>Precio</label><input type="number" value="${p.price}" /></div><div class="field"><label>Stock</label><input type="number" value="${p.stock}" /></div></div><div class="field"><label>Descripción</label><textarea rows="5">${escapeHtml(p.description)}</textarea></div><div class="edit-product-actions"><button class="btn btn-outline" data-view="${state.adminTab === 'products' ? 'admin' : 'seller'}">Cancelar</button><button class="btn btn-primary" data-action="save-edit">Guardar cambios</button></div></section></div>`;
}

function reportReviewView() {
  return `<div class="page"><button class="link-arrow" data-view="admin" style="margin-bottom:25px">← Volver al panel</button><div class="form-page-head"><span class="eyebrow">Moderación del marketplace</span><h1>Revisar reporte.</h1><p>Analiza la incidencia y registra una resolución para mantener la tienda en orden.</p></div><section class="panel panel-pad review-card"><div class="review-summary"><span class="status orange">Abierto</span><h3>Publicación #1248</h3><p><strong>Motivo:</strong> La imagen del producto no coincide con la descripción.</p><p><strong>Reportado por:</strong> Nexo Digital</p></div><div class="field"><label>Resolución</label><select><option>Marcar como resuelto</option><option>Solicitar corrección al vendedor</option><option>Escalar a revisión legal</option></select></div><div class="field"><label>Notas del administrador</label><textarea rows="5" placeholder="Escribe la decisión y las observaciones..."></textarea></div><div class="edit-product-actions"><button class="btn btn-outline" data-view="admin">Cancelar</button><button class="btn btn-primary" data-action="resolve-report">Guardar resolución</button></div></section></div>`;
}

function downloadInvoicePdf() {
  const totals = cartTotals();
  const doc = new jsPDF();
  doc.setFillColor(18, 184, 166);
  doc.roundedRect(18, 15, 18, 18, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(1.6);
  doc.lines([[4, -6], [-3, 7], [3, -1], [-2, 6]], 24, 20);
  doc.setTextColor(16, 32, 51);
  doc.setFontSize(20);
  doc.text('TechMarket', 43, 27);
  doc.setFontSize(10);
  doc.setTextColor(102, 118, 138);
  doc.text('Marketplace de tecnología', 43, 34);
  doc.setTextColor(16, 32, 51);
  doc.setFontSize(14);
  doc.text('FACTURA', 150, 23);
  doc.setFontSize(10);
  doc.setTextColor(102, 118, 138);
  doc.text('TM-2026-00842', 150, 30);
  doc.text('09 nov 2026', 150, 36);
  doc.setDrawColor(229, 235, 240);
  doc.line(18, 45, 192, 45);
  doc.setTextColor(8, 127, 120);
  doc.setFontSize(9);
  doc.text('FACTURADO A', 18, 57);
  doc.text('MÉTODO DE ENTREGA', 110, 57);
  doc.setTextColor(16, 32, 51);
  doc.setFontSize(10);
  doc.text('Alex García', 18, 65);
  doc.text('alex@correo.com', 18, 72);
  doc.text('Ciudad de México', 18, 79);
  doc.text('Envío estándar', 110, 65);
  doc.text('Entrega estimada: 12 nov 2026', 110, 72);
  doc.text('Pago: tarjeta terminación 2048', 110, 79);
  doc.line(18, 88, 192, 88);
  doc.setTextColor(102, 118, 138);
  doc.setFontSize(9);
  doc.text('PRODUCTO', 18, 98);
  doc.text('CANT.', 112, 98);
  doc.text('PRECIO', 140, 98);
  doc.text('TOTAL', 174, 98);
  let y = 108;
  doc.setTextColor(16, 32, 51);
  state.cart.forEach((p) => {
    const qty = state.qty[p.id] || 1;
    doc.setFontSize(10);
    doc.text(p.name, 18, y);
    doc.setTextColor(102, 118, 138);
    doc.setFontSize(8);
    doc.text(p.category, 18, y + 6);
    doc.setTextColor(16, 32, 51);
    doc.setFontSize(10);
    doc.text(String(qty), 112, y);
    doc.text(money(p.price), 140, y);
    doc.text(money(p.price * qty), 174, y);
    y += 19;
    doc.setDrawColor(229, 235, 240);
    doc.line(18, y - 7, 192, y - 7);
  });
  y += 6;
  doc.setTextColor(102, 118, 138);
  doc.text('Subtotal', 135, y);
  doc.setTextColor(16, 32, 51);
  doc.text(money(totals.subtotal), 174, y);
  y += 9;
  doc.setTextColor(102, 118, 138);
  doc.text('Envío', 135, y);
  doc.setTextColor(16, 32, 51);
  doc.text(totals.shipping ? money(totals.shipping) : 'Gratis', 174, y);
  y += 10;
  doc.setDrawColor(229, 235, 240);
  doc.line(135, y, 192, y);
  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Total pagado', 135, y);
  doc.text(money(totals.total), 174, y);
  doc.save('factura-TechMarket-TM-2026-00842.pdf');
}

function downloadCsv() {
  const rowsByTab = {
    users: [['Usuario', 'Rol', 'Registro', 'Estado'], ['Alex García', 'Comprador', 'Hoy, 10:42', 'Activo'], ['Nexo Digital', 'Vendedor', 'Ayer, 18:20', 'Activo'], ['María López', 'Vendedor', '08 nov, 12:04', 'Pendiente']],
    products: [['Producto', 'Vendedor', 'Precio', 'Estado'], ...products.map(p => [p.name, p.seller, p.price, 'Publicado'])],
    sales: [['Pedido', 'Comprador', 'Producto', 'Total', 'Estado'], ['TM-2026-00842', 'Alex García', 'Sony WH-1000XM5', 6999, 'Completada'], ['TM-2026-00841', 'Carlos Ruiz', 'MacBook Air M3', 24999, 'En camino']],
    reports: [['Elemento', 'Motivo', 'Reportado por', 'Estado'], ['Publicación #1248', 'Imagen no coincide', 'Nexo Digital', 'Abierto'], ['Usuario #0842', 'Actividad inusual', 'Sistema', 'En revisión']]
  };
  const rows = rowsByTab[state.adminTab] || rowsByTab.users;
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `techmarket-${state.adminTab}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  window.setTimeout(() => { URL.revokeObjectURL(url); anchor.remove(); }, 100);
  showToast('Archivo CSV descargado');
}

function productModal() {
  if (state.modal !== 'product') return '';
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" onclick="event.stopPropagation()"><div class="modal-head"><div><span class="eyebrow">Panel de vendedor</span><h2 id="modal-title">Nuevo producto</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">×</button></div><p class="muted">Publica una nueva oferta en tu catálogo. En producción, este formulario se conectará con <code>POST /seller/products</code>.</p><div class="form-row"><div class="field"><label>Nombre del producto</label><input placeholder="Ej. ASUS Zenbook 14" /></div><div class="field"><label>Categoría</label><select><option>Laptops</option><option>Audio</option><option>Periféricos</option><option>Monitores</option><option>Componentes</option></select></div></div><div class="form-row"><div class="field"><label>Precio</label><input type="number" placeholder="24999" /></div><div class="field"><label>Stock inicial</label><input type="number" placeholder="10" /></div></div><div class="field"><label>Descripción</label><textarea rows="3" placeholder="Describe las características principales..."></textarea></div><div class="modal-actions"><button class="btn btn-outline" data-action="close-modal">Cancelar</button><button class="btn btn-primary" data-action="save-product">Guardar publicación ${icons.arrow}</button></div></section></div>`;
}

function renderView() {
  switch (state.view) {
    case 'login': return authView(false);
    case 'register': return authView(true);
    case 'forgot-password': return forgotPasswordView();
    case 'catalog': return catalogView();
    case 'detail': return detailView();
    case 'edit-product': return editProductView();
    case 'report-review': return reportReviewView();
    case 'cart': return cartView();
    case 'invoice': return invoiceView();
    case 'seller': return sellerView();
    case 'admin': return adminView();
    default: return homeView();
  }
}

function render() {
  document.querySelector('#app').innerHTML = `<div class="app-shell">${header()}<main>${renderView()}</main>${footer()}<div class="toast" id="toast">Listo.</div>${productModal()}</div>`;
  bindDynamicInputs();
}

function showToast(message = 'Listo.') {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2300);
}

function bindDynamicInputs() {
  const search = document.querySelector('#catalog-search');
  search?.addEventListener('input', (event) => { state.search = event.target.value; render(); const input = document.querySelector('#catalog-search'); input?.focus(); input?.setSelectionRange(state.search.length, state.search.length); });
  document.querySelector('#catalog-sort')?.addEventListener('change', (event) => { state.sort = event.target.value; render(); });
  document.querySelector('#seller-range')?.addEventListener('change', (event) => { state.salesRange = event.target.value; render(); });
}

document.addEventListener('click', (event) => {
  const viewEl = event.target.closest('[data-view]');
  if (viewEl) {
    const view = viewEl.dataset.view;
    if (view === 'detail') setView('detail', { selected: products.find(p => p.id === Number(viewEl.dataset.id)) || products[0] });
    else setView(view);
    return;
  }
  const categoryEl = event.target.closest('[data-category]');
  if (categoryEl) { state.category = categoryEl.dataset.category; state.view = 'catalog'; render(); return; }
  const adminTab = event.target.closest('[data-admin-tab]');
  if (adminTab) { state.adminTab = adminTab.dataset.adminTab; state.openMenu = null; render(); return; }
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === 'toggle-menu') { state.openMenu = state.openMenu === actionEl.dataset.menu ? null : actionEl.dataset.menu; render(); return; }
  if (action === 'edit-product') { state.openMenu = null; state.adminTab = state.view === 'admin' ? 'products' : state.adminTab; setView('edit-product', { selected: products.find(p => p.id === Number(actionEl.dataset.id)) || products[0] }); return; }
  if (action === 'view-product') { state.openMenu = null; setView('detail', { selected: products.find(p => p.id === Number(actionEl.dataset.id)) || products[0] }); return; }
  if (action === 'export-csv') { downloadCsv(); return; }
  if (action === 'review-report') { setView('report-review'); return; }
  if (action === 'resolve-report') { state.adminTab = 'reports'; setView('admin'); showToast('Reporte marcado para seguimiento'); return; }
  if (action === 'save-edit') { setView(state.adminTab === 'products' ? 'admin' : 'seller'); showToast('Producto actualizado correctamente'); return; }
  if (action === 'add' || action === 'add-detail') { const p = action === 'add' ? products.find(x => x.id === Number(actionEl.dataset.id)) : state.selected; if (p && !state.cart.some(x => x.id === p.id)) { state.cart.push(p); state.qty[p.id] = 1; } showToast(`${p.name} se agregó al carrito`); render(); return; }
  if (action === 'remove') { state.cart = state.cart.filter(p => p.id !== Number(actionEl.dataset.id)); render(); return; }
  if (action === 'cart-plus' || action === 'cart-minus') { const id = Number(actionEl.dataset.id); state.qty[id] = Math.max(1, (state.qty[id] || 1) + (action === 'cart-plus' ? 1 : -1)); render(); return; }
  if (action === 'qty-plus' || action === 'qty-minus') { showToast('Cantidad actualizada'); return; }
  if (action === 'login') { showToast('Sesión iniciada correctamente'); setTimeout(() => setView('catalog'), 450); return; }
  if (action === 'reset-password') { showToast('Contraseña actualizada correctamente'); setTimeout(() => setView('login'), 700); return; }
  if (action === 'new-product') { state.modal = 'product'; render(); return; }
  if (action === 'close-modal') { state.modal = null; render(); return; }
  if (action === 'save-product') { state.modal = null; render(); showToast('Publicación guardada. Lista para conectarse con el backend.'); return; }
  if (action === 'download-pdf') { downloadInvoicePdf(); showToast('Factura PDF descargada'); return; }
  if (action === 'print-invoice') {
    const previousTitle = document.title;
    document.title = 'Factura-TechMarket-TM-2026-00842';
    window.setTimeout(() => { window.print(); document.title = previousTitle; }, 80);
    return;
  }
  if (action === 'toast') { const label = actionEl.textContent.trim(); state.openMenu = null; render(); showToast(label ? `${label} seleccionado` : 'Listo.'); return; }
  if (action === 'search') { setView('catalog'); setTimeout(() => document.querySelector('#catalog-search')?.focus(), 100); }
});

window.addEventListener('hashchange', () => { const next = window.location.hash.replace('#/', '') || 'home'; if (validViews.includes(next) && next !== state.view) setView(next); });
render();
