import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { InnerPageShell } from "@/components/layout/InnerPageShell";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import { faqJsonLd, pageMetadata, SERVICE_OFFERS } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "AI software company — products, web & mobile apps",
  description:
    "Xeroura Technologies is an AI software company for teams worldwide. We ship production AI products, websites, mobile apps, and custom software — studio in Hyderabad, India.",
  path: "/ai-software",
});

const faqs = [
  {
    question: "What does Xeroura Technologies do?",
    answer:
      "Xeroura Technologies is an AI and software company. We build production AI products, websites, mobile apps, and custom enterprise software for operators who need systems that stay up after launch.",
  },
  {
    question: "Does Xeroura work with companies outside India?",
    answer:
      "Yes. The studio is in HITEC City, Hyderabad, and we deliver for teams worldwide — remote, hybrid, or with embedded squads inside your tools.",
  },
  {
    question: "What software does Xeroura build?",
    answer:
      "AI copilots and workflow automation, school and customer-service platforms, web applications, iOS and Android apps, and long-running custom software with architecture you can audit.",
  },
  {
    question: "Is Xeroura a product company or a services company?",
    answer:
      "Both. We ship our own AI products and we run client delivery — embedded squads, milestone programs, and capability transfer — under one engineering standard.",
  },
] as const;

export default function AiSoftwarePage() {
  return (
    <InnerPageShell>
      <JsonLd data={faqJsonLd(faqs)} />

      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Worldwide</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h1 className={ip.h1}>
              An AI software company
              <br />
              <span className={ip.h1Accent}>for teams everywhere</span>
            </h1>
            <p className={ip.lead}>
              {site.legalName} builds production AI products, websites, mobile apps, and custom
              software. The studio sits in Hyderabad; the work is for operators anywhere who need
              systems that survive contact with real users.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/contact">Start a conversation</ButtonLink>
              <ButtonLink href="/products" variant="secondary">
                See the products
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>What we ship</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>AI, web, mobile, and custom software</h2>
            <p className={`${ip.bodyLg} mt-3 max-w-2xl`}>
              One bar whether the buyer is in Hyderabad or on another continent. The product, the
              website, and the app are meant to run as one system.
            </p>
          </Reveal>
          <ul className="mt-12 space-y-0">
            {SERVICE_OFFERS.map((item, i) => (
              <li
                key={item.name}
                className={`${ip.hairline} grid gap-4 py-8 sm:grid-cols-[4.5rem_1fr] sm:gap-8`}
              >
                <span className="font-display text-2xl font-light tracking-[-0.03em] text-[#7ec8ff]/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className={ip.h3}>{item.name}</h3>
                  <p className={`${ip.bodyLg} mt-2 max-w-2xl`}>{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Why teams pick us</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>Built to be the product you keep</h2>
            <p className={`${ip.bodyLg} mt-4 max-w-2xl`}>
              The software that lasts is the system teams still run a year later. That is the bar:
              production AI, not a demo; websites and apps on the same stack; delivery you can
              audit.
            </p>
          </Reveal>
          <ul className="mt-10 max-w-2xl space-y-8">
            <li>
              <h3 className={ip.h3}>Own products, not only slides</h3>
              <p className={`${ip.bodyLg} mt-2`}>
                inQ, LiveBot, Xeroura AI and the rest of the suite run in live operations. Client
                work is held to the same review gates.
              </p>
            </li>
            <li>
              <h3 className={ip.h3}>Worldwide delivery, one studio</h3>
              <p className={`${ip.bodyLg} mt-2`}>
                Embedded squads, milestone programs, or a ramp into your team. Time zones and
                tooling flex; architecture and ownership do not.
              </p>
            </li>
            <li>
              <h3 className={ip.h3}>Web and mobile in the same fabric</h3>
              <p className={`${ip.bodyLg} mt-2`}>
                A marketing site, an operator console, and a phone app should share data, design,
                and release cadence — not three vendors.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Questions</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>Straight answers</h2>
          </Reveal>
          <dl className="mt-10 max-w-2xl space-y-8">
            {faqs.map((item) => (
              <div key={item.question}>
                <dt className={ip.h3}>{item.question}</dt>
                <dd className={`${ip.bodyLg} mt-2`}>{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${ip.section} pt-4`}>
        <div className={ip.container}>
          <Reveal>
            <div
              className={`${ip.hairline} flex flex-col items-start justify-between gap-6 pt-10 sm:flex-row sm:items-center`}
            >
              <p className={`${ip.bodyLg} max-w-2xl`}>
                Looking for the Hyderabad office, or ready to brief a product?{" "}
                <Link href="/hyderabad" className={ip.link}>
                  HITEC City studio
                </Link>
                {" · "}
                <Link href="/services" className={ip.link}>
                  How we engage
                </Link>
                .
              </p>
              <ButtonLink href="/contact">Talk to us</ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </InnerPageShell>
  );
}
