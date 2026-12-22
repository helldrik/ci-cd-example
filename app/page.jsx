'use client';

import { useState } from 'react';
import { calculateCart, formatMoney, ITEM_PRICE, MAX_QUANTITY, FREE_SHIPPING_THRESHOLD } from '../lib/cart.mjs';

export default function Home() {
  const [quantity, setQuantity] = useState(1);
  const cart = calculateCart(quantity);

  return (
    <main className="shell">
      <header className="masthead">
        <span className="brand"><span className="brand-icon" aria-hidden="true">↗</span> SHIP IT.</span>
        <span className="status"><span aria-hidden="true" /> CI/CD DEMO</span>
      </header>
      <div className="hero">
        <p className="eyebrow">FROM CODE TO PRODUCTION</p>
        <h1>Small app.<br /><span>Big workflow.</span></h1>
        <p>Change the quantity, watch the totals update, and follow this app from a pull request to a successful deployment.</p>
      </div>
      <section className="cart" aria-labelledby="cart-heading">
        <div className="product">
          <div className="product-icon" aria-hidden="true">↗</div>
          <div><p className="label">DEMO PRODUCT</p><h2 id="cart-heading">The Developer Kit</h2><p>{formatMoney(ITEM_PRICE)} each</p></div>
        </div>
        <div className="quantity-row">
          <span>Quantity</span>
          <div className="stepper">
            <button type="button" aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
            <output aria-label="Quantity">{quantity}</output>
            <button type="button" aria-label="Increase quantity" disabled={quantity === MAX_QUANTITY} onClick={() => setQuantity(q => Math.min(MAX_QUANTITY, q + 1))}>+</button>
          </div>
        </div>
        <dl aria-live="polite">
          <div><dt>Subtotal</dt><dd data-testid="subtotal">{formatMoney(cart.subtotal)}</dd></div>
          <div><dt>Shipping</dt><dd data-testid="shipping">{cart.shipping === 0 ? 'Free' : formatMoney(cart.shipping)}</dd></div>
          <div className="total"><dt>Total</dt><dd data-testid="total">{formatMoney(cart.total)}</dd></div>
        </dl>
        <p className="note">Free shipping on orders of {formatMoney(FREE_SHIPPING_THRESHOLD)} or more. No real purchases are made.</p>
      </section>
      <footer><span>Git</span><span>GitHub Actions</span><span>Docker</span><span>Coolify</span></footer>
    </main>
  );
}
