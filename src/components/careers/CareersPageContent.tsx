"use client";

import { useState } from "react";
import { CareersForm } from "@/components/CareersForm";
import { Reveal } from "@/components/Reveal";
import { ip } from "@/lib/inner-page";
import {
  CAREERS_OTHER_ROLE_ID,
  careerJobs,
  type CareerJob,
} from "@/lib/careers-jobs";

function JobRow({
  job,
  expanded,
  onToggle,
  onApply,
}: {
  job: CareerJob;
  expanded: boolean;
  onToggle: () => void;
  onApply: () => void;
}) {
  return (
    <article className={`${ip.hairline} py-8`}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className={ip.eyebrow}>
            {job.department}
            <span className="mx-2 text-white/20">·</span>
            <span className="normal-case tracking-normal text-white/30">{job.type}</span>
          </p>
          <h2 className={`${ip.h2} mt-3`}>{job.title}</h2>
          <p className={`${ip.muted} mt-2 text-sm`}>
            {job.location} · {job.experience}
          </p>
          <p className={`${ip.bodyLg} mt-3 max-w-2xl`}>{job.summary}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <button
            type="button"
            onClick={onToggle}
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition hover:border-white/30 hover:text-white"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
          <button
            type="button"
            onClick={onApply}
            className="rounded-full border border-[#7ec8ff]/35 bg-[#7ec8ff]/10 px-4 py-2 text-sm font-medium text-[#7ec8ff] transition hover:border-[#7ec8ff]/55 hover:bg-[#7ec8ff]/15"
          >
            Apply
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className={ip.h3}>What you&apos;ll do</h3>
            <ul className="mt-4 space-y-2.5">
              {job.responsibilities.map((item) => (
                <li key={item} className={`${ip.body} flex gap-3`}>
                  <span
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#7ec8ff]/70"
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={ip.h3}>What we&apos;re looking for</h3>
            <ul className="mt-4 space-y-2.5">
              {job.requirements.map((item) => (
                <li key={item} className={`${ip.body} flex gap-3`}>
                  <span
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#7ec8ff]/70"
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </article>
  );
}

export function CareersPageContent() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    careerJobs[0]?.id ?? CAREERS_OTHER_ROLE_ID,
  );

  function scrollToForm(roleId: string) {
    setSelectedRoleId(roleId);
    window.requestAnimationFrame(() => {
      document
        .getElementById("careers-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <>
      <section className={ip.section}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Careers</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h1 className={ip.h1}>
              Build enterprise AI
              <br />
              <span className={ip.h1Accent}>with us</span>
            </h1>
            <p className={ip.lead}>
              We&apos;re hiring in HITEC City, Hyderabad and remotely across India — marketing,
              engineering, data, and sales. Explore open roles below—or tell us how you&apos;d like
              to contribute if you don&apos;t see a perfect fit.
            </p>
          </Reveal>
        </div>
      </section>

      <section className={ip.sectionAlt}>
        <div className={ip.container}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Open roles</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>{careerJobs.length} open positions</h2>
            <p className={`${ip.bodyLg} mt-3 max-w-2xl`}>
              Engineering and data roles are remote across India; other teams are based in Hyderabad
              with hybrid options.
            </p>
          </Reveal>

          <div className="mt-4">
            {careerJobs.map((job, index) => (
              <Reveal key={job.id} delayMs={index * 50}>
                <JobRow
                  job={job}
                  expanded={expandedId === job.id}
                  onToggle={() =>
                    setExpandedId((current) => (current === job.id ? null : job.id))
                  }
                  onApply={() => scrollToForm(job.id)}
                />
              </Reveal>
            ))}
          </div>

          <Reveal delayMs={careerJobs.length * 50}>
            <div
              className={`${ip.hairline} flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between`}
            >
              <div>
                <h2 className={ip.h3}>Interested in working with us?</h2>
                <p className={`${ip.body} mt-2 max-w-xl`}>
                  Don&apos;t see your role listed? Apply for other opportunities and tell us the
                  position you&apos;re aiming for—we review every profile.
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollToForm(CAREERS_OTHER_ROLE_ID)}
                className="shrink-0 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white/80 transition hover:border-white/30 hover:text-white"
              >
                Apply for other roles
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={`${ip.section} pt-4`} id="apply">
        <div className={`${ip.container} max-w-3xl`}>
          <Reveal>
            <div className={ip.eyebrowRow}>
              <p className={ip.eyebrow}>Apply</p>
              <span className={ip.eyebrowRule} aria-hidden />
            </div>
            <h2 className={ip.h2}>Submit your application</h2>
            <p className={`${ip.bodyLg} mt-3`}>
              The selected role carries through from the listing above. You can change it in the
              dropdown before you submit.
            </p>
            <div className="mt-8">
              <CareersForm
                theme="dark"
                selectedRoleId={selectedRoleId}
                onSelectedRoleIdChange={setSelectedRoleId}
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
