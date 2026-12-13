"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { StageVariant } from "./DeviceScene";
import type { Product, ProductSlide } from "@/lib/products";
import { productHasMobile, productHasWeb } from "@/lib/products";

/**
 * three.js only loads on the client, and only on pages that mount the stage,
 * so it never touches the first paint of the rest of the site.
 */
const DeviceScene = dynamic(() => import("./DeviceScene"), {
  ssr: false,
  loading: () => null,
});

type ProductDeviceStageProps = {
  product: Product;
  showTag?: boolean;
  className?: string;
  /** Hide in-bezel UI while flat flight anchors own the shared-layout morph. */
  hideScreens?: boolean;
  /** Stop rendering frames (e.g. while the detail view covers the stage). */
  paused?: boolean;
};

function screenOf(
  product: Product,
  kind: "web" | "mobile",
): ProductSlide | undefined {
  if (kind === "web") {
    return product.webScreen ?? product.hoverSlides[0];
  }
  return product.mobileScreen ?? product.hoverSlides[0];
}

/**
 * Laptop + phone on a pedestal, rendered in WebGL (see DeviceScene). The lid
 * opens for products with a web app, the phone stands up for products with a
 * mobile app, and mobile-only products bring the phone forward.
 *
 * The screens' on-page rects are mirrored onto two invisible
 * `data-product-screen` divs every frame, so the showcase's shared-layout
 * morph can measure where each screen is, exactly as it did with DOM devices.
 */
export function ProductDeviceStage({
  product,
  showTag = false,
  className = "",
  hideScreens = false,
  paused = false,
}: ProductDeviceStageProps) {
  const reduced = useReducedMotion();
  const hasWeb = productHasWeb(product);
  const hasMobile = productHasMobile(product);
  const webProxyRef = useRef<HTMLDivElement>(null);
  const mobileProxyRef = useRef<HTMLDivElement>(null);
  // Preview switch while the stage design is being reviewed: ?stage=slab
  const [variant, setVariant] = useState<StageVariant>("mirror");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("stage");
    if (q === "floor" || q === "plinth" || q === "mirror" || q === "slab") {
      setVariant(q);
    }
  }, []);

  const web = screenOf(product, "web");
  const mobile = screenOf(product, "mobile");

  return (
    <div className={`relative h-full w-full bg-transparent ${className}`}>
      {/* Soft key-light bloom from the galaxy side, behind the WebGL layer. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute left-[8%] top-[6%] h-[72%] w-[80%] blur-3xl"
          style={{
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 64% 46%, rgba(90,160,245,0.26) 0%, rgba(40,95,190,0.1) 44%, transparent 74%)",
          }}
        />
      </div>

      {/* The canvas bleeds past the click target so the pedestal and its
          shadow are never clipped by the button's box. */}
      <div
        className="pointer-events-none absolute -bottom-[8%] -left-[10%] -right-[8%] -top-[12%]"
        aria-hidden
      >
        <DeviceScene
          variant={variant}
          laptopOpen={hasWeb}
          phoneUp={hasMobile}
          phoneLead={hasMobile && !hasWeb}
          webSrc={hasWeb ? web?.src : undefined}
          mobileSrc={hasMobile ? mobile?.src : undefined}
          hideScreens={hideScreens}
          reduced={!!reduced}
          paused={paused}
          webProxyRef={webProxyRef}
          mobileProxyRef={mobileProxyRef}
        />
        <div
          ref={webProxyRef}
          data-product-screen="web"
          className="pointer-events-none absolute left-0 top-0 h-0 w-0"
        />
        <div
          ref={mobileProxyRef}
          data-product-screen="mobile"
          className="pointer-events-none absolute left-0 top-0 h-0 w-0"
        />
      </div>

      {/* Screen reader text for what the devices show. */}
      <span className="sr-only">
        {hasWeb && web ? web.alt : null}
        {hasWeb && hasMobile ? ". " : null}
        {hasMobile && mobile ? mobile.alt : null}
      </span>

      {showTag ? (
        <p className="absolute left-1 top-0 z-[3] max-w-[52%] text-[0.62rem] leading-relaxed text-white/45 sm:left-2">
          {product.tag}
        </p>
      ) : null}
    </div>
  );
}
