import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "AI, web & mobile app development",
  description:
    "Xeroura Technologies builds AI products, websites, mobile apps, and custom software for teams worldwide — embedded squads, milestone delivery, and capability transfer.",
  path: "/services",
});

const capabilities = [
  {
    title: "AI products and automation",
    body: "Copilots, ticket intelligence, workflow engines, and domain AI shipped into live operations — not a slide deck.",
  },
  {
    title: "Websites and web platforms",
    body: "Marketing sites, operator dashboards, and customer portals engineered to the same standard as our own products.",
  },
  {
    title: "Mobile apps",
    body: "iOS and Android apps for students, parents, field teams, and customers, wired into the same backend as the web product.",
  },
  {
    title: "Custom software",
    body: "Architecture, integrations, and long-running platforms for teams that need ownership after we leave.",
  },
] as const;

const engagementModels = [
  {
    title: "Embedded squads",
    body: "Engineers and leads join your tools, ceremonies, and compliance guardrails—so delivery feels native to your org, not bolted on.",
  },
  {
    title: "Milestone delivery",
    body: "Clear scope slices, demos on a cadence, and explicit acceptance criteria—ideal when you need predictability alongside speed.",
  },
  {
    title: "Ramp & transition",
    body: "Structured onboarding, documentation, and handover so capability lands with your team and does not walk out the door on day one.",
  },
] as const;

const practices = [
  {
    title: "Architecture & security",
    detail:
      "Threat modeling, access patterns, and review gates suited to regulated and high-trust environments.",
  },
  {
    title: "Data & integrations",
    detail:
      "Pipelines, APIs, and observability so systems stay connected and measurable as they grow.",
  },
  {
    title: "Reliability & ownership",
    detail:
      "Runbooks, on-call expectations, and SLAs that match how your business actually operates.",
  },
] as const;

export default function ServicesPage() {
  return (
    <InnerPageShell>
      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Services</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h1 className={ip.h1}>
              Software delivery worldwide—
              <br />
              <span className={ip.h1Accent}>not generic staff aug</span>
            </h1>
            <p className={ip.lead}>
              {site.legalName} helps you ship AI products, websites, mobile apps, and custom
              software — from a Hyderabad studio, for teams anywhere. Engagements are outcome-led:
              how we work, how we govern risk, and how we transfer capability back to your team
              when you are ready.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Start a conversation</ButtonLink>
              <ButtonLink href="/products" variant="secondary">
                View products
              </ButtonLink>
            </div>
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
            <h2 className={ip.h2}>AI, web, mobile, and custom software</h2>
            <p className={`${ip.bodyLg} mt-3 max-w-2xl`}>
              One engineering standard across product work and client programs — so the website, the
              app, and the AI layer do not drift apart.
            </p>
          </Reveal>
          <ul className="mt-12 space-y-0">
            {capabilities.map((item, i) => (
              <Reveal key={item.title} delayMs={i * 70}>
                <li className={`${ip.hairline} grid gap-4 py-8 sm:grid-cols-[4.5rem_1fr] sm:gap-8`}>
                  <span className="font-display text-2xl font-light tracking-[-0.03em] text-[#7ec8ff]/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className={ip.h3}>{item.title}</h3>
                    <p className={`${ip.bodyLg} mt-2 max-w-2xl`}>{item.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Engagements</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>Ways we work with you</h2>
            <p className={`${ip.bodyLg} mt-3 max-w-2xl`}>
              Pick the shape that matches your constraints—same standards across every model.
            </p>
          </Reveal>

          <ol className="mt-12 space-y-0">
            {engagementModels.map((p, i) => (
              <Reveal key={p.title} delayMs={i * 80}>
                <li
                  id={i === engagementModels.length - 1 ? "workforce" : undefined}
                  className={`${ip.hairline} grid gap-4 py-8 sm:grid-cols-[4.5rem_1fr] sm:gap-8`}
                >
                  <span className="font-display text-2xl font-light tracking-[-0.03em] text-[#7ec8ff]/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className={ip.h3}>{p.title}</h3>
                    <p className={`${ip.bodyLg} mt-2 max-w-2xl`}>{p.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${ip.section} pt-4`}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>How we run delivery</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>Engineering discipline you can audit</h2>
            <p className={`${ip.bodyLg} mt-3 max-w-2xl`}>
              Under the hood, the same practices apply whether we are embedded, milestone-based, or
              helping you ramp internal capacity.
            </p>
          </Reveal>

          <ul className="mt-10 space-y-6">
            {practices.map((row, i) => (
              <Reveal key={row.title} delayMs={i * 70}>
                <li className="max-w-2xl">
                  <h3 className={ip.h3}>{row.title}</h3>
                  <p className={`${ip.body} mt-2`}>{row.detail}</p>
                </li>
              </Reveal>
            ))}
          </ul>

          <Reveal delayMs={200}>
            <div
              className={`${ip.hairline} mt-14 flex flex-col items-start justify-between gap-6 pt-10 sm:flex-row sm:items-center`}
            >
              <p className={`${ip.bodyLg} max-w-2xl`}>
                Product innovation, client programs, and workforce capacity sit in one operating
                fabric—so velocity does not trade off against continuity. Work with us worldwide,
                from the Hyderabad studio or remote.
              </p>
              <ButtonLink href="/contact" variant="secondary">
                Talk through your context
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </InnerPageShell>
  );
}
