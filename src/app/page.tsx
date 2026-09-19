import type { Metadata } from "next";
import { HomeLanding } from "@/components/landing/HomeLanding";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "AI products & software worldwide",
    description: site.description,
    path: "/",
  }),
  title: {
    absolute: `${site.name} | AI products & software worldwide`,
  },
};

export default function HomePage() {
  return <HomeLanding />;
}
