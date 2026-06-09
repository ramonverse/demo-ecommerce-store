"use client";

import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatPrice, getProduct, type Product } from "@/lib/products";

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

export default function CheckoutPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setClientSecret(sessionStorage.getItem("checkout-client-secret"));
    const productSlug = sessionStorage.getItem("checkout-product-slug");
    setSelectedProduct(productSlug ? (getProduct(productSlug) ?? null) : null);
  }, []);

  const options = useMemo(
    () => ({
      clientSecret: clientSecret ?? ""
    }),
    [clientSecret]
  );

  if (!stripePromise) {
    return (
      <main className="centered-page">
        <h1>Stripe publishable key missing</h1>
        <p>Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env, then restart the dev server.</p>
        <Link href="/">Back to store</Link>
      </main>
    );
  }

  if (!clientSecret) {
    return (
      <main className="centered-page">
        <h1>No active checkout</h1>
        <p>Choose a cap first so the app can create a Stripe Checkout Session.</p>
        <Link href="/">Back to store</Link>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <Link href="/" className="back-link">
          Back to caps
        </Link>
        <div>
          <p className="eyebrow">Secure checkout</p>
          <h1>Checkout</h1>
        </div>
      </header>

      <section className="checkout-shell">
        <aside className="order-summary" aria-label="Order summary">
          {selectedProduct ? (
            <>
              <div className="summary-image">
                <Image
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  width={420}
                  height={420}
                />
              </div>
              <div className="summary-copy">
                <div className="product-title-row">
                  <p className="brand">{selectedProduct.badge}</p>
                  <span>{selectedProduct.color}</span>
                </div>
                <h2>{selectedProduct.name}</h2>
                <p>{selectedProduct.description}</p>
              </div>
              <dl className="summary-total">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(selectedProduct.price)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>Calculated by Stripe</dd>
                </div>
                <div>
                  <dt>Total today</dt>
                  <dd>{formatPrice(selectedProduct.price)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <div className="summary-copy">
              <p className="eyebrow">Order summary</p>
              <h2>Your cap is ready</h2>
              <p>Stripe will show the full item details before payment.</p>
            </div>
          )}
        </aside>

        <section className="stripe-panel" aria-label="Payment details">
          <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </section>
      </section>
    </main>
  );
}
