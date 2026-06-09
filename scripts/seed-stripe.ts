import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import Stripe from "stripe";
import { products } from "../lib/products";

const envPath = resolve(process.cwd(), ".env");

function parseEnv(contents: string) {
  return Object.fromEntries(
    contents
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.trim().startsWith("#"))
      .map((line) => {
        const index = line.indexOf("=");
        if (index === -1) return [line.trim(), ""];
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      })
  );
}

function serializeEnv(values: Record<string, string>) {
  const preferredOrder = [
    "NEXT_PUBLIC_APP_URL",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "STRIPE_SECRET_KEY",
    ...products.map((product) => product.envKey)
  ];

  const seen = new Set(preferredOrder);
  const ordered = preferredOrder.map((key) => `${key}=${values[key] ?? ""}`);
  const rest = Object.entries(values)
    .filter(([key]) => !seen.has(key))
    .map(([key, value]) => `${key}=${value}`);

  return [...ordered, ...rest].join("\n") + "\n";
}

async function ensurePromoCode(stripe: Stripe) {
  const existingPromotionCodes = await stripe.promotionCodes.list({
    code: "HATS20",
    limit: 1
  });

  if (existingPromotionCodes.data[0]) {
    console.log("Promotion code HATS20 already exists.");
    return;
  }

  const coupon = await stripe.coupons.create({
    percent_off: 20,
    duration: "forever",
    name: "Bay Area Cap Co. HATS20",
    metadata: {
      demo_store: "bay-area-cap-co",
      code: "HATS20"
    }
  });

  await stripe.promotionCodes.create({
    coupon: coupon.id,
    code: "HATS20",
    active: true
  });

  console.log("Created promotion code HATS20.");
}

async function main() {
  const currentEnv = existsSync(envPath) ? parseEnv(readFileSync(envPath, "utf8")) : {};
  const secretKey = process.env.STRIPE_SECRET_KEY ?? currentEnv.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Set STRIPE_SECRET_KEY in .env before running npm run seed.");
  }

  const stripe = new Stripe(secretKey, {
    apiVersion: "2025-08-27.basil"
  });

  const nextEnv: Record<string, string> = {
    NEXT_PUBLIC_APP_URL: "http://localhost:3001",
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "",
    ...currentEnv,
    STRIPE_SECRET_KEY: secretKey
  };

  for (const product of products) {
    const stripeProduct = await stripe.products.create({
      name: product.name,
      description: product.description,
      metadata: {
        demo_store_slug: product.slug,
        logo: product.badge
      }
    });

    const price = await stripe.prices.create({
      product: stripeProduct.id,
      unit_amount: product.price,
      currency: "usd",
      metadata: {
        demo_store_slug: product.slug
      }
    });

    nextEnv[product.envKey] = price.id;
    console.log(`${product.name}: ${price.id}`);
  }

  await ensurePromoCode(stripe);

  writeFileSync(envPath, serializeEnv(nextEnv));
  console.log(`\nUpdated ${envPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
