import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCart, formatMoney } from '../../lib/cart.mjs';

test('adds shipping below the free-shipping threshold', () => {
  assert.deepEqual(calculateCart(1), { subtotal: 1500, shipping: 499, total: 1999 });
  assert.deepEqual(calculateCart(3), { subtotal: 4500, shipping: 499, total: 4999 });
});
test('removes shipping when the qualifying quantity is reached', () => {
  assert.deepEqual(calculateCart(4), { subtotal: 6000, shipping: 0, total: 6000 });
});
test('supports the maximum quantity', () => {
  assert.deepEqual(calculateCart(10), { subtotal: 15000, shipping: 0, total: 15000 });
});
test('rejects invalid quantities', () => {
  for (const bad of [0, -1, 1.5, 11, NaN, Infinity, '2', null]) {
    assert.throws(() => calculateCart(bad), RangeError);
  }
});
test('formats cents as USD', () => {
  assert.equal(formatMoney(1999), '$19.99');
});
