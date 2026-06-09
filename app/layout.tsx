import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bay Area Cap Co.",
  description: "Demo ecommerce store with embedded Stripe Checkout."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
