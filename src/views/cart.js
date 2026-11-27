import { DocumentoPdf } from '../core/pdf.js';
import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { prepararSeleccion } from '../core/perfil-api.js';
import { money, escapeHtml } from '../core/utils.js';
import '../styles/cart.css';

const formatAmount = (value) => new Intl.NumberFormat('es-SV', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2,
}).format(Number(value) || 0);

export function cartTotals() {
  const subtotal = state.cart.reduce((sum, p) => sum + p.price * (state.qty[p.id] || 1), 0);
  const shipping = subtotal > 999 ? 0 : 149;
  return { subtotal, shipping, total: subtotal + shipping };
}

const entregaYpago = () => {
  const direcciones = state.direcciones || [];
  const metodos = (state.metodos || []).filter((m) => m.confirmadoEn);
  const seleccion = state.seleccion;
  const lineaDireccion = (d) => escapeHtml([
    d.destinatario, `${d.calle} ${d.numeroExterior}`, `${d.colonia}, ${d.ciudad} ${d.codigoPostal}`,
  ].filter(Boolean).join(' · '));
  const columna = (titulo, items, nombre, activoId, vacio, crear) => `<div class="checkout-col">
    <h4>${titulo}</h4>
    ${items.length ? items.map((item) => `<label class="checkout-option ${String(item.id) === String(activoId) ? 'is-selected' : ''}">
      <input type="radio" name="${nombre}" value="${item.id}" ${String(item.id) === String(activoId) ? 'checked' : ''} data-seleccion="${nombre}" />
      <span><strong>${escapeHtml(item.alias ?? item.detalle ?? '')}</strong><small>${nombre === 'direccionId' ? lineaDireccion(item) : `${escapeHtml(item.titular)}${item.vencimiento ? ` · vence ${escapeHtml(item.vencimiento)}` : ''}`}</small></span>
    </label>`).join('') : `<p class="muted">${vacio}</p><button class="btn btn-outline btn-small" data-navigate="profile">${crear}</button>`}
  </div>`;
  if (!state.cart.length) return '';
  // Si la persona aún no elige, se toma la dirección y el pago predeterminados.
  prepararSeleccion();
  return `<section class="panel panel-pad checkout-block">
    <h3>Entrega y pago</h3>
    <div class="checkout-grid">
      ${columna('Dirección de envío', direcciones, 'direccionId', seleccion.direccionId, 'Todavía no guardas direcciones.', 'Agregar dirección')}
      ${columna('Método de pago', metodos, 'metodoPagoId', seleccion.metodoPagoId, 'Sin métodos confirmados.', 'Agregar método')}
    </div>
    <div class="field">
      <label for="checkout-nota">Nota para el vendedor (opcional)</label>
      <textarea id="checkout-nota" name="nota" rows="2" maxlength="500" data-seleccion="nota">${escapeHtml(seleccion.nota ?? '')}</textarea>
    </div>
    <p class="checkout-aviso">El pedido guarda la dirección y el medio elegidos en este momento; si los cambias después, la factura no se modifica. No se cobra dinero real.</p>
  </section>`;
};

export function cartView() {
  const totals = cartTotals();
  return `<div class="page"><div style="margin-bottom:28px"><span class="eyebrow">Tu selección</span><h1 style="font-size:42px;margin:9px 0">Carrito de compra.</h1><p style="margin:0">Revisa tus productos antes de confirmar el pedido.</p></div>${state.cart.length ? `${entregaYpago()}<div class="cart-layout"><section class="panel panel-pad"><div class="row between" style="margin-bottom:10px"><h3 style="margin:0">Productos (${state.cart.length})</h3><button class="link-arrow" data-view="catalog">Seguir comprando</button></div>${state.cart.map(p => `<div class="cart-item"><div class="cart-thumb"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div><div><div class="cart-name">${escapeHtml(p.name)}</div><div class="cart-meta">${escapeHtml(p.category)} · ${escapeHtml(p.seller)}</div><div class="qty" style="margin-top:9px"><button data-action="cart-minus" data-id="${p.id}">−</button><strong>${state.qty[p.id] || 1}</strong><button data-action="cart-plus" data-id="${p.id}">+</button></div></div><div class="cart-price"><div>${money(p.price * (state.qty[p.id] || 1))}</div><button class="link-arrow" data-action="remove" data-id="${p.id}" style="font-size:10px;margin-top:12px;color:#c05a57">${icons.trash} Eliminar</button></div></div>`).join('')}</section><aside class="panel panel-pad order-summary"><h3>Resumen estimado</h3><div class="summary-row"><span>Subtotal</span><strong>${formatAmount(totals.subtotal)}</strong></div><div class="summary-row"><span>Envío</span><strong>${totals.shipping ? formatAmount(totals.shipping) : 'Gratis'}</strong></div><div class="summary-row total"><span>Total estimado</span><span>${formatAmount(totals.total)}</span></div><button class="btn btn-primary checkout-button" data-action="checkout">Confirmar compra</button><p style="font-size:11px;text-align:center;margin:14px 0 0">El servidor comprobará stock y calculará el total definitivo. Compra ficticia sin pago real.</p></aside></div>` : `<section class="panel empty-state"><div class="empty-icon">${icons.cart}</div><h3>Tu carrito está vacío</h3><p>Explora el catálogo y agrega productos.</p><button class="btn btn-primary" data-view="catalog">Explorar productos</button><button class="btn btn-outline" data-action="invoice-list" style="margin-left:8px">Mis facturas</button></section>`}</div>`;
}

export function invoicesView() {
  const entries = state.invoiceHistory || [];
  return `<div class="page"><span class="eyebrow">Historial de compras</span><h1>Mis facturas</h1><section class="panel panel-pad">${entries.length
    ? `<div style="display:grid;gap:12px">${entries.map(i => `<div class="summary-row"><span><strong>${escapeHtml(i.number)}</strong> · ${escapeHtml(i.status)} · ${new Date(i.created_at).toLocaleDateString('es-SV')}${i.shippingAddress ? `<small class="invoice-list-destino">Enviar a ${escapeHtml(i.shippingAddress)}</small>` : ''}${i.payment ? `<small class="invoice-list-pago">${escapeHtml(i.payment.detail)}</small>` : ''}</span><span>${formatAmount(i.total)} <button class="btn btn-outline btn-small" data-action="invoice-open" data-id="${escapeHtml(i.id)}">Ver detalle</button></span></div>`).join('')}</div>`
    : '<p>Aún no tienes facturas registradas.</p>'}</section><button class="btn btn-outline" data-view="catalog">Volver al catálogo</button></div>`;
}

export function invoiceView() {
  const i = state.invoice;
  if (!i) return `<div class="page"><section class="panel empty-state"><h2>No hay factura seleccionada</h2><p>Consulta tu historial de pedidos para ver una factura registrada.</p><button class="btn btn-primary" data-action="invoice-list">Ver mis facturas</button></section></div>`;
  const rows = (i.items || []).map(item => `<tr><td><strong>${escapeHtml(item.name)}</strong><br><span class="muted">${escapeHtml(item.category || '')}</span></td><td>${item.quantity}</td><td>${formatAmount(item.unitPrice)}</td><td>${formatAmount(item.lineTotal)}</td></tr>`).join('');
  return `<div class="page invoice-page"><div class="invoice-toolbar"><div><span class="eyebrow">Pedido registrado</span><h1 style="font-size:40px;margin:9px 0">Tu factura está lista.</h1><p style="margin:0">Comprobante ficticio: no se ha procesado ningún pago.</p></div><div class="invoice-toolbar-actions"><button class="btn btn-outline btn-small" data-action="print-invoice">${icons.print} Imprimir factura</button><button class="btn btn-teal btn-small" data-action="download-pdf">${icons.check} Guardar como PDF</button></div></div><section class="panel invoice" id="invoice-document"><div class="invoice-head"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><div class="invoice-number" style="margin-top:12px">Marketplace de tecnología</div></div><div style="text-align:right"><strong>FACTURA</strong><div class="invoice-number">${escapeHtml(i.number)}</div><div class="invoice-number">${new Date(i.createdAt).toLocaleDateString('es-MX')}</div></div></div><div class="invoice-meta"><div><span class="eyebrow" style="font-size:9px">Facturado a</span><p><strong>${escapeHtml(i.buyer.name)}</strong><br>${escapeHtml(i.buyer.email)}</p></div><div><span class="eyebrow" style="font-size:9px">Enviar a</span><p>${escapeHtml(i.shippingAddress || 'Sin dirección registrada')}</p></div><div><span class="eyebrow" style="font-size:9px">Método de pago</span><p><strong>${escapeHtml(i.payment ? i.payment.detail : 'Sin método registrado')}</strong><br>${escapeHtml(i.payment ? `Pago ${i.payment.status}` : 'Sin pago real')}</p></div><div><span class="eyebrow" style="font-size:9px">Estado del pedido</span><p><strong>${escapeHtml(i.status)}</strong><br>Sin pago real</p></div></div><table class="invoice-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>${i.note ? `<div class="invoice-note"><span class="eyebrow" style="font-size:9px">Nota para el vendedor</span><p>${escapeHtml(i.note)}</p></div>` : ''}<div class="invoice-total"><div class="invoice-total-box"><div class="summary-row"><span>Subtotal</span><strong>${formatAmount(i.subtotal)}</strong></div><div class="summary-row"><span>Envío</span><strong>${formatAmount(i.shipping)}</strong></div><div class="summary-row"><span>Descuento</span><strong>${formatAmount(i.discount)}</strong></div><div class="summary-row total"><span>Total</span><span>${formatAmount(i.total)}</span></div></div></div></section><div class="invoice-actions"><button class="btn btn-outline btn-small" data-view="catalog">Seguir comprando</button><button class="btn btn-teal btn-small" data-action="invoice-list">Mis facturas</button></div></div>`;
}

export function downloadInvoicePdf() {
  const invoice = state.invoice;
  if (!invoice) throw new Error('No hay una factura seleccionada.');
  const doc = new DocumentoPdf();
  let y = 20;
  doc.setFontSize(18);
  doc.text('TechMarket | Factura de laboratorio', 15, y);
  y += 11;
  doc.setFontSize(10);
  doc.text(`Número: ${invoice.number}`, 15, y); y += 7;
  doc.text(`Fecha: ${new Date(invoice.createdAt).toLocaleDateString('es-SV')}`, 15, y); y += 7;
  doc.text(`Comprador: ${invoice.buyer.name}`, 15, y); y += 7;
  doc.text(`Correo: ${invoice.buyer.email}`, 15, y); y += 7;
  if (invoice.shippingAddress) { doc.text(doc.splitTextToSize(`Enviar a: ${invoice.shippingAddress}`, 120), 15, y); y += 10; }
  if (invoice.payment) { doc.text(`Pago: ${invoice.payment.detail} (${invoice.payment.status})`, 15, y); y += 7; }
  if (invoice.note) { doc.text(doc.splitTextToSize(`Nota: ${invoice.note}`, 120), 15, y); y += 10; }
  y += 3;
  for (const item of invoice.items || []) {
    if (y > 268) { doc.addPage(); y = 20; }
    const name = `${item.name} (${item.quantity} x ${formatAmount(item.unitPrice)})`;
    doc.text(doc.splitTextToSize(name, 120), 15, y);
    doc.text(formatAmount(item.lineTotal), 145, y);
    y += 13;
  }
  if (y > 244) { doc.addPage(); y = 20; }
  y += 5;
  doc.text(`Subtotal: ${formatAmount(invoice.subtotal)}`, 15, y); y += 8;
  doc.text(`Envío: ${formatAmount(invoice.shipping)}`, 15, y); y += 8;
  doc.text(`Descuento: ${formatAmount(invoice.discount)}`, 15, y); y += 8;
  doc.setFontSize(13);
  doc.text(`TOTAL: ${formatAmount(invoice.total)}`, 15, y); y += 12;
  doc.setFontSize(9);
  doc.text('Comprobante de una compra ficticia. No representa un pago real.', 15, y);
  doc.save(`factura-${invoice.number}.pdf`);
}
