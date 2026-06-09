import Link from "next/link";
import { getStripe } from "@/lib/stripe";

export default async function ReturnPage({
  searchParams
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  let status = "unknown";
  let email: string | null = null;
  let message =
    "Stripe returned control to the app. You can start another checkout any time.";

  if (sessionId) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      status = session.status ?? "unknown";
      email = session.customer_details?.email ?? null;
    } catch {
      status = "invalid";
      message =
        "We could not verify that checkout session. Start a new order from the store if needed.";
    }
  }

  return (
    <main className="centered-page">
      <p className="eyebrow">Order status</p>
      <h1>{status === "complete" ? "Payment complete" : "Checkout returned"}</h1>
      <p>
        {status === "complete"
          ? `Thanks${email ? `, ${email}` : ""}. Your demo cap order is confirmed.`
          : message}
      </p>
      <Link href="/">Back to store</Link>
    </main>
  );
}
