import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import { pageMetadata } from "@/lib/seo";
import { mailtoHref, site, telHref } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "AI software company in Hyderabad — HITEC City",
  description:
    "Xeroura Technologies is an AI, web, and mobile software company in HITEC City, Hyderabad. Office at Awfis N Heights, Siddiq Nagar — products, custom software, and delivery pods.",
  path: "/hyderabad",
});

const focus = [
  {
    title: "AI products",
    body: "School operations, customer service, copilots, and workflow software designed in Hyderabad and used in production.",
  },
  {
    title: "Websites and platforms",
    body: "Web apps and sites with the same architecture and review bar as the products we ship under our own name.",
  },
  {
    title: "Mobile apps",
    body: "Companion iOS and Android apps for campuses, field teams, and customers — not a separate vendor stream.",
  },
] as const;

export default function HyderabadPage() {
  return (
    <InnerPageShell>
      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Hyderabad</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h1 className={ip.h1}>
              AI and software from
              <br />
              <span className={ip.h1Accent}>HITEC City</span>
            </h1>
            <p className={ip.lead}>
              {site.legalName} is a software company in Hyderabad. From HITEC City we design AI
              products, websites, and mobile apps for schools, enterprises, and operators who need
              systems that stay up after the launch week.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Visit or write to us</ButtonLink>
              <ButtonLink href="/ai-software" variant="secondary">
                Worldwide
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Why Hyderabad</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>A studio in the city&apos;s software core</h2>
            <p className={`${ip.bodyLg} mt-4 max-w-2xl`}>
              HITEC City is where a large share of India&apos;s product and IT work already happens.
              We chose it so engineering, design, and client delivery sit in one place — close to
              the talent and the companies we build for. Work can be on-site here, hybrid, or
              remote across India; the office is the hub, not a letterhead.
            </p>
          </Reveal>
        </div>
      </section>

      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>From this office</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>What Hyderabad teams hire us for</h2>
          </Reveal>
          <ul className="mt-10 max-w-2xl space-y-8">
            {focus.map((item) => (
              <li key={item.title}>
                <h3 className={ip.h3}>{item.title}</h3>
                <p className={`${ip.bodyLg} mt-2`}>{item.body}</p>
              </li>
            ))}
          </ul>
          <p className={`${ip.body} mt-10 max-w-2xl`}>
            See the{" "}
            <Link href="/products" className={ip.link}>
              product suite
            </Link>
            ,{" "}
            <Link href="/ai-software" className={ip.link}>
              worldwide work
            </Link>
            , or{" "}
            <Link href="/about" className={ip.link}>
              how the company is set up
            </Link>
            .
          </p>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Office</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>Awfis N Heights, HITEC City</h2>
            <address className={`${ip.bodyLg} mt-4 not-italic`}>
              {site.address.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <p className={`${ip.body} mt-4`}>
              {site.phone}
              <span className="mx-2 text-white/20">·</span>
              <Link href={mailtoHref()} className={ip.link}>
                {site.email}
              </Link>
            </p>
            <p className={`${ip.muted} mt-2 text-sm`}>
              Coordinates {site.address.lat}, {site.address.lng}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Contact the Hyderabad office</ButtonLink>
              <a
                href={site.address.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:border-brand-accent/50 hover:bg-white/10"
              >
                Open in Google Maps
              </a>
            </div>
            <p className={`${ip.muted} mt-8 text-sm`}>
              Prefer a call?{" "}
              <a className={ip.link} href={telHref()}>
                {site.phone}
              </a>
            </p>
          </Reveal>
        </div>
      </section>
    </InnerPageShell>
  );
}
