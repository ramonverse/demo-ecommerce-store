import { NextResponse } from "next/server";
import { getProduct } from "@/lib/products";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const { slug } = (await request.json()) as { slug?: string };
    const product = slug ? getProduct(slug) : undefined;

    if (!product) {
      return NextResponse.json({ error: "Unknown product." }, { status: 400 });
    }

    const price = process.env[product.envKey];

    if (!price) {
      return NextResponse.json(
        { error: `Missing ${product.envKey}. Run npm run seed after adding Stripe keys.` },
        { status: 500 }
      );
    }

    const requestOrigin = new URL(request.url).origin;
    const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL;
    const appUrl =
      configuredAppUrl && !configuredAppUrl.includes("localhost")
        ? configuredAppUrl
        : requestOrigin;
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      mode: "payment",
      allow_promotion_codes: true,
      line_items: [
        {
          price,
          quantity: 1
        }
      ],
      return_url: `${appUrl}/return?session_id={CHECKOUT_SESSION_ID}`,
      metadata: {
        product_slug: product.slug
      }
    });

    return NextResponse.json({ clientSecret: session.client_secret });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
