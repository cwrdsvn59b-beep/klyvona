import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { validPaidOrder, type Order } from './paypal.ts';
const browser = 'a'.repeat(64);
function paid(): Order {
 return { id: 'ORDER123456', status: 'COMPLETED', purchase_units: [{
 custom_id: 'tarot:' + createHash('sha256').update(browser).digest('hex'),
 amount: { currency_code: 'USD', value: '1.00' },
 payments: { captures: [{ id: 'CAPTURE123', status: 'COMPLETED', amount: { currency_code: 'USD', value: '1.00' } }] }
 }] };
}
test('only completed matching browser-bound $1 USD capture grants access', () => {
 assert.equal(validPaidOrder(paid(), 'ORDER123456', browser), true);
 assert.equal(validPaidOrder(paid(), 'OTHER123456', browser), false);
 assert.equal(validPaidOrder(paid(), 'ORDER123456', 'b'.repeat(64)), false);
 for (const status of ['CREATED', 'APPROVED', 'VOIDED']) {
  const order = paid(); order.status = status;
  assert.equal(validPaidOrder(order, order.id, browser), false);
 }
 for (const value of ['0.01', '0.99', '2.00']) {
  const order = paid(); order.purchase_units[0].payments!.captures![0].amount.value = value;
  assert.equal(validPaidOrder(order, order.id, browser), false);
 }
 const order = paid(); order.purchase_units[0].payments!.captures![0].status = 'PENDING';
 assert.equal(validPaidOrder(order, order.id, browser), false);
 const wrongCurrency = paid(); wrongCurrency.purchase_units[0].amount.currency_code = 'EUR';
 assert.equal(validPaidOrder(wrongCurrency, wrongCurrency.id, browser), false);
});
