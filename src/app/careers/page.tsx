import type { Metadata } from "next";
import { CareersPageContent } from "@/components/careers/CareersPageContent";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Careers in Hyderabad",
  description: `Join ${site.legalName} in HITEC City, Hyderabad — open roles in AI, engineering, data, marketing, and sales.`,
  path: "/careers",
});

export default function CareersPage() {
  return (
    <InnerPageShell>
      <CareersPageContent />
    </InnerPageShell>
  );
}
