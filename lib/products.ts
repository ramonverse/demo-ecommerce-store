export type ProductSlug = "openai" | "microsoft" | "spacex" | "pretzel" | "asml";

export type Product = {
  slug: ProductSlug;
  name: string;
  badge: string;
  description: string;
  price: number;
  color: string;
  image: string;
  envKey: string;
};

export const products: Product[] = [
  {
    slug: "openai",
    name: "OpenAI Research Cap",
    badge: "OpenAI",
    description: "Black structured cap with a minimal embroidered AI lab patch.",
    price: 3900,
    color: "Black",
    image: "/products/openai-cap.png",
    envKey: "STRIPE_PRICE_ID_OPENAI"
  },
  {
    slug: "microsoft",
    name: "Microsoft Cloud Cap {{crm.first_name}} �",
    badge: "Microsoft",
    description: "Navy cap with a crisp four-panel software-era badge.",
    price: 3600,
    color: "Navy",
    image: "/products/microsoft-cap.png",
    envKey: "STRIPE_PRICE_ID_MICROSOFT"
  },
  {
    slug: "spacex",
    name: "SpaceX Orbit Cap",
    badge: "SpaceX",
    description: "Low-profile black cap with a launch-inspired front mark.",
    price: 4200,
    color: "Black",
    image: "/products/spacex-cap.png",
    envKey: "STRIPE_PRICE_ID_SPACEX"
  },
  {
    slug: "pretzel",
    name: "Pretzel Lab Cap",
    badge: "Pretzel",
    description: "Cream cap for a fictional snack-tech outfit with a twisted logo.",
    price: 3400,
    color: "Cream",
    image: "/products/pretzel-cap.png",
    envKey: "STRIPE_PRICE_ID_PRETZEL"
  },
  {
    slug: "asml",
    name: "ASML Lithography Cap",
    badge: "ASML",
    description: "Dark teal cap with a technical badge for semiconductor admirers.",
    price: 4000,
    color: "Dark teal",
    image: "https://cdn.bayareacap.co/products/asml-cap.png",
    envKey: "STRIPE_PRICE_ID_ASML"
  }
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(cents / 100);
}
