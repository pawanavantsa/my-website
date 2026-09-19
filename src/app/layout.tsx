import type { Metadata } from "next";
import { DM_Sans, Outfit, Syne } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { SiteChrome } from "@/components/SiteChrome";
import { ThemeProvider } from "@/components/ThemeProvider";
import { organizationJsonLd, SITE_URL } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-hero-title",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} | AI products & software worldwide`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.legalName, url: SITE_URL }],
  creator: site.legalName,
  publisher: site.legalName,
  category: "technology",
  keywords: [
    "AI software company",
    "AI products",
    "custom software development",
    "web development",
    "mobile app development",
    "software company Hyderabad",
    "Xeroura Technologies",
  ],
  openGraph: {
    title: `${site.name} | AI products & software worldwide`,
    description: site.description,
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | AI products & software worldwide`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`dark ${outfit.variable} ${dmSans.variable} ${syne.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" href="/sounds/name-reveal-flips.mp3" as="fetch" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen overflow-x-clip font-sans">
        <JsonLd data={organizationJsonLd()} />
        <ThemeProvider>
          <main className="relative z-10">{children}</main>
          <SiteChrome />
        </ThemeProvider>
      </body>
    </html>
  );
}
