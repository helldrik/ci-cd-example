// Money is represented as integer cents to avoid floating-point rounding errors.
export const ITEM_PRICE = 1500;
export const SHIPPING_PRICE = 499;
export const FREE_SHIPPING_THRESHOLD = 5000;
export const MAX_QUANTITY = 10;

export function calculateCart(quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    throw new RangeError(`Quantity must be an integer from 1 to ${MAX_QUANTITY}`);
  }
  const subtotal = quantity * ITEM_PRICE;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function formatMoney(cents) {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
