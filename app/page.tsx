"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatPrice, products, type ProductSlug } from "@/lib/products";

type CheckoutSessionPayload = {
  clientSecret: string;
};

export default function Home() {
  const router = useRouter();
  const [loadingSlug, setLoadingSlug] = useState<ProductSlug | null>(null);
  const [error, setError] = useState("");
  const checkoutRequests = useRef(new Map<ProductSlug, Promise<CheckoutSessionPayload>>());

  useEffect(() => {
    router.prefetch("/checkout");
  }, [router]);

  function prepareCheckout(slug: ProductSlug) {
    const cachedRequest = checkoutRequests.current.get(slug);
    if (cachedRequest) {
      return cachedRequest;
    }

    const request = fetch("/api/checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ slug })
    }).then(async (response) => {
      if (!response.ok) {
        checkoutRequests.current.delete(slug);
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Checkout could not be started.");
      }

      return (await response.json()) as CheckoutSessionPayload;
    });

    checkoutRequests.current.set(slug, request);
    return request;
  }

  async function buyCap(slug: ProductSlug) {
    setLoadingSlug(slug);
    setError("");

    try {
      const payload = await prepareCheckout(slug);
      sessionStorage.setItem("checkout-client-secret", payload.clientSecret);
      sessionStorage.setItem("checkout-product-slug", slug);
      router.push("/checkout");
    } catch (checkoutError) {
      const message =
        checkoutError instanceof Error ? checkoutError.message : "Checkout could not be started.";
      setError(message);
      setLoadingSlug(null);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a href="#catalog" className="brand-lockup">
          <span>BA</span>
          Bay Area Cap Co.
        </a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">San Francisco startup merch</p>
          <h1>Bay Area Cap Co.</h1>
          <p>
            Crisp logo caps for founder demos, office shelves, and checkout flows that need to
            feel like the real thing.
          </p>
          <div className="hero-actions">
            <a href="#catalog" className="button-link">
              Shop caps
            </a>
          </div>
          <div className="promo-callout">
            <span>HATS20</span>
            <p>Use promo code HATS20 at checkout for 20% off your demo drop.</p>
          </div>
        </div>

        <div className="hero-showcase" aria-hidden="true">
          <Image src="/products/openai-cap-hero.png" alt="" width={680} height={680} priority />
        </div>
      </section>

      <section className="catalog" id="catalog" aria-label="Caps">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Limited demo drop</p>
            <h2>Logo Caps</h2>
          </div>
        </div>

        {error ? <p className="error">{error}</p> : null}

        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.slug}>
              <div className="product-image">
                <img
                  src={product.image}
                  alt={product.name}
                />
              </div>
              <div className="product-info">
                <div>
                  <div className="product-title-row">
                    <p className="brand">{product.badge}</p>
                    <span>{product.color}</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>
                <div className="buy-row">
                  <span>
                    {formatPrice(product.price)}
                    <small>Ships as demo inventory</small>
                  </span>
                  <button
                    type="button"
                    onFocus={() => prepareCheckout(product.slug).catch(() => undefined)}
                    onPointerEnter={() => prepareCheckout(product.slug).catch(() => undefined)}
                    onClick={() => buyCap(product.slug)}
                    disabled={loadingSlug === product.slug}
                  >
                    {loadingSlug === product.slug ? "Opening..." : "Buy"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
