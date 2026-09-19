import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import { getProductBySlug, products } from "@/lib/products";
import { pageMetadata, productJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return pageMetadata({
    title: `${product.name} — ${product.tag}`,
    description: `${product.overview} Built by ${site.legalName} in Hyderabad.`,
    path: `/products/${product.slug}`,
  });
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <InnerPageShell>
      <JsonLd data={productJsonLd(product)} />
      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Product</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <p className="text-sm font-medium text-[#7ec8ff]">{product.tag}</p>
            <h1 className={`${ip.h1} mt-3`}>{product.name}</h1>
            <p className={`${ip.lead} max-w-3xl`}>{product.overview}</p>
            <p className={`${ip.body} mt-4 max-w-3xl`}>
              Built by {site.legalName} in HITEC City, Hyderabad.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Request a demo</ButtonLink>
              <ButtonLink href="/products" variant="secondary">
                All products
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={`${ip.section} pt-0`}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Key features</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <ul className="mt-2 max-w-2xl space-y-0">
              {product.features.map((feature) => (
                <li
                  key={feature}
                  className={`${ip.hairline} flex gap-3 py-4 text-base text-white/55`}
                >
                  <span
                    className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#7ec8ff]/80"
                    aria-hidden
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <p className={`${ip.muted} mt-10 text-sm`}>
              Need this tailored to your stack?{" "}
              <a href="/contact" className={ip.link}>
                Talk to us
              </a>
              .
            </p>
          </Reveal>
        </div>
      </section>
    </InnerPageShell>
  );
}
