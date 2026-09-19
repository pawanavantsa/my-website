import type { Metadata } from "next";
import Link from "next/link";
import { ProductsShowcase } from "@/components/products/ProductsShowcase";
import { products } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "AI products",
  description: `Explore ${products.length} AI products from ${site.legalName} — inQ, Xeroura CS, LiveBot, Xeroura AI, and more. Built in Hyderabad for teams worldwide.`,
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <section className="sr-only">
        <h1>AI products from {site.name}</h1>
        <p>
          {site.legalName} designs and ships AI software, web platforms, and mobile apps for teams
          worldwide, from a studio in HITEC City, Hyderabad. The suite includes:
        </p>
        <ul>
          {products.map((product) => (
            <li key={product.slug}>
              <Link href={`/products/${product.slug}`}>
                {product.name} — {product.tag}
              </Link>
              . {product.overview}
            </li>
          ))}
        </ul>
      </section>
      <ProductsShowcase products={products} />
    </>
  );
}
