# Demo Ecommerce Store

A small Next.js storefront for logo caps inspired by well-known Bay Area startup and technology companies. The catalog and product imagery are mocked. Stripe Checkout is real and embedded directly inside the app.

## Setup

Install dependencies:

```bash
npm install
```

Create `.env` from the example:

```bash
cp .env.example .env
```

Set these Stripe values:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

## Seed Stripe

After `STRIPE_SECRET_KEY` is set, run:

```bash
npm run seed
```

The script creates one Stripe Product and one one-time Price for each cap, ensures the `HATS20` promotion code exists, then writes the generated `STRIPE_PRICE_ID_*` values into `.env`.

## Run

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Stripe Notes

Use Stripe test keys while developing. Embedded Checkout requires `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in the browser and `STRIPE_SECRET_KEY` on the server. If you deploy the app, update `NEXT_PUBLIC_APP_URL` to the deployed origin so Stripe can return users to the correct `/return` route after payment.
