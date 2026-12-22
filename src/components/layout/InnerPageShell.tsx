import Link from "next/link";
import type { ReactNode } from "react";
import { ProductNodeField } from "@/components/products/ProductNodeField";
import { ip } from "@/lib/inner-page";
import { products } from "@/lib/products";
import { site } from "@/lib/site";
import { SocialLinks } from "@/components/SocialLinks";

export function InnerPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-white">
      {/* Fixed starfield stage — scrolls under content, never locks the page. */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute inset-0 bg-[#0a0a0a]" />

        {/* Soft cyan orbs — same language as the products showcase. */}
        <div
          className="products-showcase-orb absolute left-[8%] top-[18%] h-40 w-40 opacity-30 max-md:opacity-20 md:h-56 md:w-56"
          style={{ animationDelay: "0s" }}
        />
        <div
          className="products-showcase-orb absolute bottom-[22%] right-[12%] h-28 w-28 opacity-25 max-md:hidden md:h-40 md:w-40"
          style={{ animationDelay: "-2.4s" }}
        />

        <div className="absolute left-1/2 top-[42%] h-[min(88vh,700px)] w-[min(142vw,700px)] -translate-x-1/2 -translate-y-1/2 opacity-35 md:left-[58%] md:top-1/2 md:h-[min(118vh,1320px)] md:w-[min(96vw,1320px)] md:opacity-70">
          <ProductNodeField
            count={products.length}
            variant="ambient"
            className="h-full w-full"
          />
        </div>

        {/* Soft vignette so type stays readable over the arcs. */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/75 to-transparent md:via-[#0a0a0a]/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/40 via-transparent to-[#0a0a0a]/90" />
      </div>

      <div className={ip.page}>
        {children}

        <footer className={`${ip.container} pb-8 pt-6 text-center`}>
          <div className="mb-4"><SocialLinks dark /></div>
          <p className={`${ip.muted} text-xs`}>
            © {new Date().getFullYear()} {site.legalName}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
            <Link
              href="/ai-software"
              className="text-white/35 transition hover:text-[#7ec8ff]"
            >
              What we build
            </Link>
            <span className="text-white/20" aria-hidden>
              ·
            </span>
            <Link
              href="/hyderabad"
              className="text-white/35 transition hover:text-[#7ec8ff]"
            >
              Hyderabad
            </Link>
            <span className="text-white/20" aria-hidden>
              ·
            </span>
            <Link
              href="/privacy-policy"
              className="text-white/35 transition hover:text-[#7ec8ff]"
            >
              Privacy Policy
            </Link>
            <span className="text-white/20" aria-hidden>
              ·
            </span>
            <Link
              href="/terms-and-conditions"
              className="text-white/35 transition hover:text-[#7ec8ff]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
