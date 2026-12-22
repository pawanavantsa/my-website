import { socialLinks } from "@/lib/site";

function SocialIcon({ label }: { label: (typeof socialLinks)[number]["label"] }) {
  if (label === "Instagram") return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
  if (label === "LinkedIn") return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M5.2 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.4 9h3.6v12H3.4V9Zm5.7 0h3.5v1.6h.1A3.8 3.8 0 0 1 16.1 8c3.8 0 4.5 2.4 4.5 5.6V21H17v-6.5c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9.1V9Z" />
    </svg>
  );
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M13.7 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5H17V3.2a22 22 0 0 0-2.5-.2c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5v3.2h2.8V21h3.4Z" />
    </svg>
  );
}

export function SocialLinks({ dark = false }: { dark?: boolean }) {
  return (
    <nav aria-label="Social media" className={`flex flex-nowrap gap-2 ${dark ? "justify-center" : "md:justify-end"}`}>
      {socialLinks.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit Xeroura on ${label}`}
          title={label}
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${dark ? "border-white/15 bg-white/5 text-white/75 hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-300" : "border-black/10 bg-white/70 text-[#555] hover:border-brand-primary/40 hover:bg-white hover:text-brand-primary"}`}
        >
          <SocialIcon label={label} />
        </a>
      ))}
    </nav>
  );
}
