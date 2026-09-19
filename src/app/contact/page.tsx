import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import { pageMetadata } from "@/lib/seo";
import { mailtoHref, site, telHref } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${site.legalName} for AI products, websites, and software projects worldwide — studio in HITEC City, Hyderabad.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <InnerPageShell>
      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Contact</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h1 className={ip.h1}>
              Let&apos;s build
              <br />
              <span className={ip.h1Accent}>what&apos;s next</span>
            </h1>
            <p className={ip.lead}>
              Partnerships, AI products, websites, mobile apps, or media — worldwide. The studio is
              in HITEC City, Hyderabad. We respond to thoughtful messages quickly.
            </p>
          </Reveal>
        </div>
      </section>

      <section className={`${ip.section} pt-0`}>
        <div className={`${ip.container} grid items-start gap-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16`}>
          <Reveal>
            <div className="space-y-8">
              <div>
                <p className={ip.eyebrow}>Email</p>
                <a className={`${ip.link} mt-2 inline-block text-base`} href={mailtoHref()}>
                  {site.email}
                </a>
              </div>
              <div>
                <p className={ip.eyebrow}>Phone</p>
                <a className={`${ip.link} mt-2 inline-block text-base`} href={telHref()}>
                  {site.phone}
                </a>
              </div>
              <div>
                <p className={ip.eyebrow}>Office</p>
                <address className={`${ip.bodyLg} mt-2 not-italic`}>
                  {site.address.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
              <div className={`${ip.hairline} pt-6`}>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className={ip.eyebrow}>CIN</dt>
                    <dd className={`${ip.body} mt-1`}>{site.cin}</dd>
                  </div>
                  <div>
                    <dt className={ip.eyebrow}>GSTIN</dt>
                    <dd className={`${ip.body} mt-1`}>{site.gstin}</dd>
                  </div>
                </dl>
              </div>

              <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08]">
                <iframe
                  title="Office location preview (Google Maps)"
                  src={site.address.googleMapsEmbedUrl}
                  width="100%"
                  className="pointer-events-none h-[220px] w-full border-0 bg-black opacity-70 grayscale-[40%] contrast-125"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href={site.address.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/20 to-transparent px-4 pb-4 pt-16 text-sm font-medium text-white outline-none transition hover:from-black focus-visible:ring-2 focus-visible:ring-[#7ec8ff]/50"
                  aria-label="Open office location in Google Maps"
                >
                  <span>
                    Open in Google Maps
                    <span
                      className="ml-1 inline-block transition group-hover:translate-x-0.5"
                      aria-hidden
                    >
                      →
                    </span>
                  </span>
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={120}>
            <ContactForm theme="dark" />
          </Reveal>
        </div>
      </section>
    </InnerPageShell>
  );
}
