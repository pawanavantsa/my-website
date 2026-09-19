import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import { pageMetadata } from "@/lib/seo";
import { mailtoHref, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About — AI software company",
  description:
    "Xeroura Technologies is an AI software company for teams worldwide. From Hyderabad we build AI products, websites, mobile apps, and custom enterprise software.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <InnerPageShell>
      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>About Xeroura</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h1 className={ip.h1}>
              An AI software company
              <br />
              <span className={ip.h1Accent}>for the modern world</span>
            </h1>
            <p className={ip.lead}>
              {site.legalName} builds intelligent digital products for teams worldwide — AI
              software, websites, mobile apps, and custom platforms — from a studio in HITEC City,
              Hyderabad. We operate a hybrid model that blends product development, client
              delivery, and end-to-end IT services.
            </p>
          </Reveal>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>What we build</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={`${ip.h2} max-w-3xl`}>
              Production systems, not prototypes.
            </h2>
            <p className={`${ip.bodyLg} mt-5 max-w-2xl`}>
              Teams in Hyderabad and across India come to us for software that has to live in
              operations: school and campus platforms, customer-service automation, copilots, and
              internal tools. We design, ship, and stay accountable after launch.
            </p>
          </Reveal>
          <ul className="mt-10 max-w-2xl space-y-5">
            <li>
              <h3 className={ip.h3}>AI products</h3>
              <p className={`${ip.body} mt-2`}>
                Copilots, workflow automation, and domain software such as inQ, LiveBot, and Xeroura
                AI — built to run in production, not as a demo.
              </p>
            </li>
            <li>
              <h3 className={ip.h3}>Websites and web platforms</h3>
              <p className={`${ip.body} mt-2`}>
                Product sites, operator consoles, and customer portals with the same engineering bar
                as our own suite.
              </p>
            </li>
            <li>
              <h3 className={ip.h3}>Mobile apps</h3>
              <p className={`${ip.body} mt-2`}>
                iOS and Android experiences that sit beside the web product — parent apps, field
                tools, and customer self-service.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Principles</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={`${ip.h2} max-w-3xl`}>
              Build with purpose. Innovate with clarity. Deliver with excellence.
            </h2>
            <p className={`${ip.bodyLg} mt-5 max-w-2xl`}>
              We believe in creating a workspace where ideas thrive, employees grow, and clients
              experience technology that truly transforms their business. Our approach is simple on
              paper—disciplined in execution.
            </p>
          </Reveal>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={`${ip.container} grid gap-12 lg:grid-cols-2 lg:gap-16`}>
          <Reveal>
            <h2 className={ip.h2}>Vision</h2>
            <p className={`${ip.bodyLg} mt-4`}>
              To build a future-ready technology ecosystem where innovation, AI-driven products, and
              human potential come together — empowering businesses, clients, and employees to grow
              without limits.
            </p>
          </Reveal>
          <Reveal delayMs={100}>
            <div className="lg:border-l lg:border-white/10 lg:pl-16">
              <h2 className={ip.h2}>Mission</h2>
              <p className={`${ip.bodyLg} mt-4`}>
                Our mission is to deliver intelligent digital solutions through a hybrid model that
                blends AI product development, client-focused project execution, and high-quality IT
                services. We aim to create a workplace where ideas are nurtured, employees thrive,
                and clients experience measurable impact.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Studio</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>HITEC City, Hyderabad</h2>
            <address className={`${ip.bodyLg} mt-4 max-w-xl not-italic`}>
              {site.address.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <p className={`${ip.body} mt-4 max-w-xl`}>
              Read{" "}
              <Link href="/ai-software" className={ip.link}>
                how we work worldwide
              </Link>
              , the{" "}
              <Link href="/hyderabad" className={ip.link}>
                Hyderabad studio
              </Link>
              , or{" "}
              <Link href="/contact" className={ip.link}>
                get in touch
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      <section className={`${ip.section} pt-8`}>
        <div className={`${ip.container} max-w-2xl`}>
          <Reveal>
            <div className={`${ip.hairline} pt-10`}>
              <h2 className={ip.h2}>Ready to work with us?</h2>
              <p className={`${ip.bodyLg} mt-3`}>
                Tell us about your roadmap—we&apos;ll help you ship, scale, and support it.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <ButtonLink href="/contact">Contact</ButtonLink>
                <ButtonLink href="/careers" variant="secondary">
                  Careers
                </ButtonLink>
              </div>
              <p className={`${ip.muted} mt-8 text-sm`}>
                Prefer email?{" "}
                <Link className={ip.link} href={mailtoHref()}>
                  {site.email}
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </InnerPageShell>
  );
}
