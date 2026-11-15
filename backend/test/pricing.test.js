import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotals, normalizeItems } from '../src/pricing.js';

test('totales calculados con centavos sin confiar en cliente', () => {
  assert.deepEqual(calculateTotals([{ quantity: 2, unitPrice: '2399.99' }]),
    { subtotal: '4799.98', shipping: '0.00', total: '4799.98' });
});
test('costo de envío cuando subtotal no supera 999', () => {
  assert.deepEqual(calculateTotals([{ quantity: 1, unitPrice: '100.00' }]),
    { subtotal: '100.00', shipping: '149.00', total: '249.00' });
});
test('999 exactos no califica al envío gratis', () => {
  assert.equal(calculateTotals([{ quantity: 1, unitPrice: '999.00' }]).total, '1148.00');
});
test('normaliza orden ascendente de IDs para bloquear productos', () => {
  assert.deepEqual(normalizeItems([{ productId: 3, quantity: 2 }, { productId: 1, quantity: 1 }]),
    [{ productId: 1, quantity: 1 }, { productId: 3, quantity: 2 }]);
});
test('rechaza cantidades invalidas y líneas duplicadas', () => {
  assert.throws(() => normalizeItems([{ productId: 1, quantity: -1 }]));
  assert.throws(() => normalizeItems([{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }]));
  assert.throws(() => normalizeItems([]));
});
