import { createHash } from 'node:crypto';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export type Order = {
  id: string;
  status: string;
  purchase_units: Array<{
    custom_id: string;
    amount: { currency_code: string; value: string };
    payments?: { captures?: Array<{ id: string; status: string; amount: { currency_code: string; value: string } }> };
  }>;
};

export function validPaidOrder(order: Order, id: string, browser: string): boolean {
  const units = order.purchase_units;
  const unit = units?.[0];
  const captures = unit?.payments?.captures;
  return order.id === id && order.status === 'COMPLETED' && units.length === 1 &&
    unit.custom_id === `tarot:${digest(browser)}` && unit.amount.currency_code === 'USD' && unit.amount.value === '1.00' &&
    captures?.length === 1 && captures[0].status === 'COMPLETED' &&
    captures[0].amount.currency_code === 'USD' && captures[0].amount.value === '1.00';
}

