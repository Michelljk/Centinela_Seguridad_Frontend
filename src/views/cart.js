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
  return `<div class="page"><div style="margin-bottom:28px"><span class="eyebrow">Tu selección</span><h1 style="font-size:42px;margin:9px 0">Carrito de compra.</h1><p style="margin:0">Revisa tus productos antes de confirmar el pedido.</p></div>${state.cart.length ? `<div class="cart-layout"><section class="panel panel-pad"><div class="row between" style="margin-bottom:10px"><h3 style="margin:0">Productos <span class="muted" style="font-size:12px;font-family:'DM Sans'">(${state.cart.length})</span></h3><button class="link-arrow" data-view="catalog">Seguir comprando</button></div>${state.cart.map(p => `<div class="cart-item"><div class="cart-thumb"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div><div><div class="cart-name">${escapeHtml(p.name)}</div><div class="cart-meta">${escapeHtml(p.category)} · ${escapeHtml(p.seller)}</div><div class="qty" style="margin-top:9px"><button data-action="cart-minus" data-id="${p.id}">−</button><strong>${state.qty[p.id] || 1}</strong><button data-action="cart-plus" data-id="${p.id}">+</button></div></div><div class="cart-price"><div>${money(p.price * (state.qty[p.id] || 1))}</div><button class="link-arrow" data-action="remove" data-id="${p.id}" style="font-size:10px;margin-top:12px;color:#c05a57">${icons.trash} Eliminar</button></div></div>`).join('')}</section><aside class="panel panel-pad order-summary"><h3>Resumen del pedido</h3><div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div><div class="summary-row"><span>Envío</span><strong>${totals.shipping ? money(totals.shipping) : 'Gratis'}</strong></div><div class="summary-row"><span>Descuento</span><strong style="color:#15967d">− ${money(0)}</strong></div><div class="summary-row total"><span>Total</span><span>${money(totals.total)}</span></div><button class="btn btn-primary checkout-button" data-view="invoice">Continuar compra</button><p style="font-size:11px;text-align:center;margin:14px 0 0">El proceso de compra validará stock y generará tu factura.</p></aside></div>` : `<section class="panel empty-state"><div class="empty-icon">${icons.cart}</div><h3>Tu carrito está vacío</h3><p>Explora el catálogo y agrega algo que te inspire.</p><button class="btn btn-primary" data-view="catalog">Explorar productos</button></section>`}</div>`;
}

export function invoiceView() {
  const totals = cartTotals();
  return `<div class="page invoice-page"><div class="invoice-toolbar"><div><span class="eyebrow">Compra confirmada</span><h1 style="font-size:40px;margin:9px 0">Tu factura está lista.</h1><p style="margin:0">Consulta, imprime o guarda tu comprobante.</p></div><div class="invoice-toolbar-actions"><button class="btn btn-outline btn-small" data-action="print-invoice">${icons.print} Imprimir factura</button><button class="btn btn-teal btn-small" data-action="download-pdf">${icons.check} Guardar como PDF</button></div></div><section class="panel invoice" id="invoice-document"><div class="invoice-head"><div><div class="brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><div class="invoice-number" style="margin-top:12px">Marketplace de tecnología</div></div><div style="text-align:right"><strong>FACTURA</strong><div class="invoice-number" style="margin-top:7px">TM-2026-00842</div><div class="invoice-number">09 nov 2026</div></div></div><div class="invoice-meta"><div><span class="eyebrow" style="font-size:9px">Facturado a</span><p><strong>Alex García</strong><br>alex@correo.com<br>Ciudad de México</p></div><div><span class="eyebrow" style="font-size:9px">Método de entrega</span><p><strong>Envío estándar</strong><br>Entrega estimada: 12 nov 2026<br>Pago: tarjeta terminación 2048</p></div></div><table class="invoice-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Total</th></tr></thead><tbody>${state.cart.map(p => `<tr><td><strong>${escapeHtml(p.name)}</strong><br><span class="muted">${escapeHtml(p.category)}</span></td><td>${state.qty[p.id] || 1}</td><td>${money(p.price)}</td><td>${money(p.price * (state.qty[p.id] || 1))}</td></tr>`).join('')}</tbody></table><div class="invoice-total"><div class="invoice-total-box"><div class="summary-row"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div><div class="summary-row"><span>Envío</span><strong>${totals.shipping ? money(totals.shipping) : 'Gratis'}</strong></div><div class="summary-row total"><span>Total pagado</span><span>${money(totals.total)}</span></div></div></div></section><div class="invoice-actions"><button class="btn btn-outline btn-small" data-view="catalog">Seguir comprando</button><button class="btn btn-teal btn-small" data-action="toast">${icons.check} Pedido confirmado</button></div></div>`;
}

export function downloadInvoicePdf() {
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