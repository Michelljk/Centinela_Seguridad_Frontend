// Todos los cálculos usan centavos enteros; no confiar en precios/totales enviados por el navegador.
export function toCents(price) {
  const number = Number(price);
  if (!Number.isFinite(number) || number < 0) throw new Error('Precio inválido en catálogo');
  return Math.round(number * 100);
}
export function toMoney(cents) { return (cents / 100).toFixed(2); }
export function calculateTotals(lines) {
  const subtotalCents = lines.reduce((sum, line) => {
    const qty = Number(line.quantity);
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 99) throw new Error('Cantidad inválida');
    return sum + toCents(line.unitPrice) * qty;
  }, 0);
  if (!Number.isSafeInteger(subtotalCents)) throw new Error('Importe fuera de rango');
  const shippingCents = subtotalCents > 99900 ? 0 : 14900;
  return {
    subtotal: toMoney(subtotalCents), shipping: toMoney(shippingCents),
    total: toMoney(subtotalCents + shippingCents),
  };
}
export function normalizeItems(items) {
  if (!Array.isArray(items) || !items.length || items.length > 30) {
    throw new Error('El pedido debe incluir entre 1 y 30 productos');
  }
  const unique = new Map();
  for (const item of items) {
    const id = Number(item.productId);
    const quantity = Number(item.quantity);
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new Error('Producto o cantidad inválidos');
    }
    if (unique.has(id)) throw new Error('No se aceptan productos duplicados');
    unique.set(id, quantity);
  }
  return [...unique.entries()].sort(([a], [b]) => a - b).map(([productId, quantity]) => ({ productId, quantity }));
}
