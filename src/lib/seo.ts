import type { Metadata } from "next";
import { site } from "@/lib/site";
import type { Product } from "@/lib/products";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://xeroura.com"
).replace(/\/$/, "");

const OG_TITLE_SUFFIX = site.name;

const STREET = [
  "Awfis N Heights, Level 6, Plot No 38, Phase 2",
  "HITEC City, Siddiq Nagar",
].join(", ");

export const SERVICE_OFFERS = [
  {
    name: "AI product development",
    description:
      "Production copilots, workflow automation, and domain AI software for operators worldwide.",
  },
  {
    name: "Custom software development",
    description:
      "Enterprise platforms, integrations, and long-running systems with architecture you can audit.",
  },
  {
    name: "Website and web platform engineering",
    description:
      "Product sites, operator consoles, and customer portals engineered to production standard.",
  },
  {
    name: "Mobile app development",
    description:
      "iOS and Android apps wired into the same backend as the web product.",
  },
] as const;

export function absoluteUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function pageMetadata({
  title,
  description,
  path,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const ogTitle = `${title} | ${OG_TITLE_SUFFIX}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: ogTitle,
      description,
      url,
      type: "website",
      locale: "en_IN",
      siteName: site.name,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
    },
  };
}

export function organizationJsonLd() {
  const orgId = `${SITE_URL}/#organization`;
  const localId = `${SITE_URL}/#hyderabad`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": orgId,
        name: site.name,
        legalName: site.legalName,
        url: SITE_URL,
        logo: absoluteUrl("/logo-infinity.png"),
        image: absoluteUrl("/logo-infinity.png"),
        email: site.email,
        telephone: site.phone,
        description: site.description,
        slogan: site.tagline,
        foundingLocation: {
          "@type": "Place",
          name: "Hyderabad, Telangana, India",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: STREET,
          addressLocality: "Hyderabad",
          addressRegion: "Telangana",
          postalCode: "500081",
          addressCountry: "IN",
        },
        areaServed: { "@type": "Place", name: "Worldwide" },
        knowsAbout: [
          "Artificial intelligence",
          "Software development",
          "Web development",
          "Mobile application development",
          "Enterprise software",
        ],
        makesOffer: SERVICE_OFFERS.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.name,
            description: service.description,
            provider: { "@id": orgId },
            areaServed: { "@type": "Place", name: "Worldwide" },
          },
        })),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: site.phone,
          email: site.email,
          contactType: "sales",
          areaServed: "Worldwide",
          availableLanguage: ["English", "Hindi", "Telugu"],
        },
        department: { "@id": localId },
      },
      {
        "@type": "LocalBusiness",
        "@id": localId,
        name: `${site.name} Hyderabad`,
        parentOrganization: { "@id": orgId },
        url: absoluteUrl("/hyderabad"),
        email: site.email,
        telephone: site.phone,
        image: absoluteUrl("/logo-infinity.png"),
        address: {
          "@type": "PostalAddress",
          streetAddress: STREET,
          addressLocality: "Hyderabad",
          addressRegion: "Telangana",
          postalCode: "500081",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: site.address.lat,
          longitude: site.address.lng,
        },
        areaServed: [
          { "@type": "City", name: "Hyderabad" },
          { "@type": "State", name: "Telangana" },
          { "@type": "Country", name: "India" },
        ],
        hasMap: site.address.googleMapsUrl,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: site.name,
        description: site.description,
        publisher: { "@id": orgId },
        inLanguage: "en",
      },
    ],
  };
}

export function productJsonLd(product: Product) {
  const os =
    product.platforms === "mobile"
      ? "iOS, Android"
      : product.platforms === "web"
        ? "Web"
        : "Web, iOS, Android";

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    description: product.overview,
    applicationCategory: "BusinessApplication",
    operatingSystem: os,
    url: absoluteUrl(`/products/${product.slug}`),
    image: product.webScreen?.src
      ? absoluteUrl(product.webScreen.src)
      : product.mobileScreen?.src
        ? absoluteUrl(product.mobileScreen.src)
        : absoluteUrl("/logo-infinity.png"),
    provider: {
      "@id": `${SITE_URL}/#organization`,
      name: site.name,
    },
  };
}

export function faqJsonLd(
  items: ReadonlyArray<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export const INDEX_PATHS = [
  "/",
  "/about",
  "/products",
  "/services",
  "/ai-software",
  "/careers",
  "/contact",
  "/hyderabad",
  "/privacy-policy",
  "/terms-and-conditions",
] as const;
