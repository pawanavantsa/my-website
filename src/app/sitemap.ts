import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { INDEX_PATHS, SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = INDEX_PATHS.map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency:
      path === "/" || path === "/products" || path === "/ai-software"
        ? "weekly"
        : "monthly",
    priority:
      path === "/"
        ? 1
        : path === "/ai-software" ||
            path === "/hyderabad" ||
            path === "/services" ||
            path === "/about"
          ? 0.9
          : path === "/privacy-policy" || path === "/terms-and-conditions"
            ? 0.3
            : 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/products/${product.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}
