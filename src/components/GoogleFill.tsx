"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Fill with Google": Google's own sign-in button (Google Identity Services, same approach as the
 * medtours portal). On success it returns a signed ID token; we read the name and email from it to
 * prefill the form, and send the token along so the server can confirm the email with Google.
 * Renders nothing when NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set or Google's script fails to load.
 */

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? "";

type GoogleId = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    ux_mode: "popup";
    auto_select?: boolean;
    use_fedcm_for_button?: boolean;
    itp_support?: boolean;
  }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
};

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

let scriptLoad: Promise<GoogleId> | undefined;

function loadGoogle() {
  scriptLoad ??= new Promise<GoogleId>((resolve, reject) => {
    const ready = () =>
      window.google?.accounts?.id
        ? resolve(window.google.accounts.id)
        : reject(new Error("Google sign-in did not load."));
    if (window.google?.accounts?.id) return ready();
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = ready;
    script.onerror = () => reject(new Error("Google sign-in did not load."));
    document.head.appendChild(script);
  }).catch((error) => {
    scriptLoad = undefined;
    throw error;
  });
  return scriptLoad;
}

export type GoogleProfile = { name: string; email: string; credential: string };

/** Reads the (unverified) payload of a Google ID token. The server verifies it separately. */
function readProfile(credential: string): GoogleProfile | null {
  try {
    const part = credential.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as { name?: string; email?: string };
    if (!data.email) return null;
    return { name: data.name ?? "", email: data.email, credential };
  } catch {
    return null;
  }
}

type Props = {
  theme?: "default" | "dark";
  onProfile: (profile: GoogleProfile) => void;
};

export function GoogleFill({ theme = "default", onProfile }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const onProfileRef = useRef(onProfile);
  onProfileRef.current = onProfile;
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [filledAs, setFilledAs] = useState<string | null>(null);
  const isDark = theme === "dark";

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    loadGoogle()
      .then((google) => {
        if (cancelled || !slot.current) return;
        google.initialize({
          client_id: GOOGLE_CLIENT_ID,
          ux_mode: "popup",
          auto_select: false,
          use_fedcm_for_button: true,
          itp_support: true,
          callback: ({ credential }) => {
            const profile = credential ? readProfile(credential) : null;
            if (!profile) return;
            setFilledAs(profile.email);
            onProfileRef.current(profile);
          },
        });
        const width = Math.min(400, Math.max(220, Math.round(slot.current.getBoundingClientRect().width)));
        google.renderButton(slot.current, {
          type: "standard",
          theme: isDark ? "filled_black" : "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "center",
          width,
        });
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("failed");
      });
    return () => {
      cancelled = true;
    };
  }, [isDark]);

  if (!GOOGLE_CLIENT_ID || state === "failed") return null;

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
        isDark ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-900/60"
      }`}
    >
      <div>
        <p className={`text-sm font-semibold ${isDark ? "text-white/80" : "text-slate-800 dark:text-slate-100"}`}>
          {filledAs ? "See? Told you." : "OMG, such a big form!"}
        </p>
        <p className={`mt-0.5 text-xs ${isDark ? "text-white/40" : "text-slate-500 dark:text-slate-400"}`}>
          {filledAs
            ? "Only 3 things left."
            : "Kidding. Sign in with Google and it's just three fields."}
        </p>
      </div>
      {/* Google's button is an iframe with a light colour scheme. On this dark site the browser paints
          a white backdrop behind a mismatched iframe, so give its container a light scheme too. */}
      <div
        ref={slot}
        className="min-h-[44px] shrink-0 overflow-hidden rounded-full sm:w-[240px]"
        style={{ colorScheme: "light" }}
        aria-busy={state === "loading"}
      />
    </div>
  );
}
