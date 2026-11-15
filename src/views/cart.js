import { jsPDF } from 'jspdf';
import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { money, escapeHtml } from '../core/utils.js';
import '../styles/cart.css';

export function cartTotals() {
  const subtotal = state.cart.reduce((sum, p) => sum + p.price * (state.qty[p.id] || 1), 0);
  const shipping = subtotal > 999 ? 0 : 149;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function cartView() {
  const totals = cartTotals();
  return `<div class="page"><div style="margin-bottom:28px"><span class="eyebrow">Tu selección</span>
    <h1 style="font-size:clamp(28px,5vw,42px);margin:9px 0">Carrito de compra.</h1>
    <p>Los importes definitivos se calcularán en el servidor al confirmar la compra.</p>
    <button class="link-arrow" data-action="list-invoices">Mis facturas</button>
  </div>${state.cart.length ? `<div class="cart-layout"><section class="panel panel-pad">
    <div class="row between" style="margin-bottom:10px"><h3 style="margin:0">Productos (${state.cart.length})</h3><button class="link-arrow" data-view="catalog">Seguir comprando</button></div>
    ${state.cart.map(p => `<div class="cart-item"><div class="cart-thumb"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div>
      <div><div class="cart-name">${escapeHtml(p.name)}</div><div class="cart-meta">${escapeHtml(p.category)} · ${escapeHtml(p.seller)}</div>
      <div class="qty" style="margin-top:9px"><button data-action="cart-minus" data-id="${p.id}" aria-label="Reducir cantidad">−</button>
      <strong>${state.qty[p.id] || 1}</strong><button data-action="cart-plus" data-id="${p.id}" aria-label="Aumentar cantidad">+</button></div></div>
      <div class="cart-price"><div>${money(p.price * (state.qty[p.id] || 1))}</div>
      <button class="link-arrow" data-action="remove" data-id="${p.id}" style="font-size:10px;color:#c05a57">${icons.trash} Eliminar</button></div></div>`).join('')}
    </section><aside class="panel panel-pad order-summary"><h3>Resumen estimado</h3>
      <div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div>
      <div class="summary-row"><span>Envío</span><strong>${totals.shipping ? money(totals.shipping) : 'Gratis'}</strong></div>
      <div class="summary-row total"><span>Total estimado</span><span>${money(totals.total)}</span></div>
      <button class="btn btn-primary checkout-button" data-action="checkout-order">Confirmar pedido ficticio</button>
      <p style="font-size:11px;text-align:center;margin:14px 0 0">Sin pagos reales. Se verificará disponibilidad y se emitirá una factura.</p>
    </aside></div>` : `<section class="panel empty-state"><div class="empty-icon">${icons.cart}</div><h3>Tu carrito está vacío</h3>
    <p>Explora el catálogo o consulta tus compras anteriores.</p><button class="btn btn-primary" data-view="catalog">Explorar productos</button>
    <button class="btn btn-outline" data-action="list-invoices">Ver mis facturas</button></section>`}</div>`;
}

export function invoicesView() {
  const invoices = state.invoices || [];
  return `<div class="page"><div class="form-page-head"><span class="eyebrow">Historial</span><h1>Mis facturas.</h1>
    <p>Consulta el detalle de tus pedidos ficticios registrados en PostgreSQL.</p></div>
    <div class="panel panel-pad"><button class="btn btn-outline btn-small" data-action="list-invoices">Actualizar listado</button>
    ${invoices.length ? `<div class="table-wrap"><table class="invoice-table"><thead><tr><th>Factura</th><th>Fecha</th><th>Total</th><th></th></tr></thead><tbody>
      ${invoices.map(i => `<tr><td>${escapeHtml(i.number)}</td><td>${new Date(i.created_at).toLocaleDateString('es-SV')}</td>
      <td>${money(Number(i.total))}</td><td><button class="btn btn-teal btn-small" data-action="view-invoice" data-id="${i.id}">Detalle</button></td></tr>`).join('')}
    </tbody></table></div>` : '<p>No hay facturas registradas todavía.</p>'}</div>
    <div class="invoice-actions"><button class="btn btn-outline" data-view="cart">Volver al carrito</button></div></div>`;
}

export function invoiceView() {
  const invoice = state.invoice;
  if (!invoice) return `<div class="page empty-state"><h2>No has seleccionado una factura.</h2>
    <p>Consulta tus facturas desde el historial.</p><button class="btn btn-primary" data-action="list-invoices">Mis facturas</button></div>`;
  const formattedDate = new Date(invoice.createdAt).toLocaleDateString('es-SV', { dateStyle: 'long' });
  return `<div class="page invoice-page"><div class="invoice-toolbar"><div><span class="eyebrow">Pedido confirmado</span>
    <h1 style="font-size:clamp(28px,5vw,40px);margin:9px 0">Tu factura está lista.</h1>
    <p>Factura de demostración. No representa un pago real.</p></div>
    <div class="invoice-toolbar-actions"><button class="btn btn-outline btn-small" data-action="print-invoice">${icons.print} Imprimir</button>
    <button class="btn btn-teal btn-small" data-action="download-pdf">${icons.check} Guardar PDF</button></div></div>
    <section class="panel invoice" id="invoice-document"><div class="invoice-head"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span>
    <span>TechMarket</span></div><div class="invoice-number" style="margin-top:12px">Marketplace ficticio de tecnología</div></div>
    <div style="text-align:right"><strong>FACTURA</strong><div class="invoice-number">${escapeHtml(invoice.number)}</div>
    <div class="invoice-number">${escapeHtml(formattedDate)}</div></div></div>
    <div class="invoice-meta"><div><span class="eyebrow">Facturado a</span><p><strong>${escapeHtml(invoice.buyer.name)}</strong>
    <br>${escapeHtml(invoice.buyer.email)}</p></div><div><span class="eyebrow">Estado</span><p><strong>Pedido confirmado</strong>
    <br>Compra ficticia · Sin datos de tarjetas</p></div></div>
    <div class="table-wrap"><table class="invoice-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Total</th></tr></thead>
    <tbody>${invoice.items.map(item => `<tr><td><strong>${escapeHtml(item.name)}</strong><br><span class="muted">${escapeHtml(item.category)}</span></td>
    <td>${item.quantity}</td><td>${money(Number(item.unitPrice))}</td><td>${money(Number(item.lineTotal))}</td></tr>`).join('')}</tbody></table></div>
    <div class="invoice-total"><div class="invoice-total-box"><div class="summary-row"><span>Subtotal</span><strong>${money(Number(invoice.subtotal))}</strong></div>
    <div class="summary-row"><span>Envío</span><strong>${Number(invoice.shipping) ? money(Number(invoice.shipping)) : 'Gratis'}</strong></div>
    <div class="summary-row total"><span>Total</span><span>${money(Number(invoice.total))}</span></div></div></div></section>
    <div class="invoice-actions"><button class="btn btn-outline btn-small" data-action="list-invoices">Mis facturas</button>
    <button class="btn btn-primary btn-small" data-view="catalog">Seguir comprando</button></div></div>`;
}

export function downloadInvoicePdf() {
  const invoice = state.invoice;
  if (!invoice) return;
  const doc = new jsPDF();
  const margin = 18;
  let y = 20;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('CENTINELA TECH MARKET', margin, y);
  y += 11; doc.setFontSize(13); doc.text('FACTURA FICTICIA', margin, y);
  y += 8; doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  doc.text(`Número: ${invoice.number}`, margin, y); y += 6;
  doc.text(`Fecha: ${new Date(invoice.createdAt).toLocaleDateString('es-SV')}`, margin, y); y += 6;
  doc.text(`Cliente: ${invoice.buyer.name}`, margin, y); y += 6;
  doc.text(`Correo: ${invoice.buyer.email}`, margin, y); y += 10;
  doc.setFont('helvetica', 'bold'); doc.text('Producto', margin, y); doc.text('Cant.', 126, y);
  doc.text('Importe', 155, y); doc.setFont('helvetica', 'normal'); y += 7;
  for (const item of invoice.items) {
    const lines = doc.splitTextToSize(item.name, 100);
    if (y + lines.length * 6 > 263) { doc.addPage(); y = 20; }
    doc.text(lines, margin, y); doc.text(String(item.quantity), 128, y);
    doc.text(money(Number(item.lineTotal)), 155, y);
    y += Math.max(8, lines.length * 6 + 2);
  }
  if (y > 246) { doc.addPage(); y = 20; }
  y += 10;
  doc.text(`Subtotal: ${money(Number(invoice.subtotal))}`, 110, y); y += 7;
  doc.text(`Envío: ${money(Number(invoice.shipping))}`, 110, y); y += 8;
  doc.setFont('helvetica', 'bold'); doc.text(`TOTAL: ${money(Number(invoice.total))}`, 110, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
  doc.text('Documento generado para un laboratorio universitario. Sin pago real.', margin, 282);
  doc.save(`factura-${invoice.number}.pdf`);
}
