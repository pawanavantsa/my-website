/**
 * Server-side bot protection for public forms: Cloudflare Turnstile, a honeypot with a
 * minimum fill time, a per-IP rate limit, and resume file checks.
 */

/** Name of the hidden field real visitors never see or fill in. */
export const HONEYPOT_FIELD = "website";
/** Name of the field holding the time (ms since epoch) the form was first shown. */
export const STARTED_AT_FIELD = "formStartedAt";
/** Faster than this from page load to submit is treated as automated. */
export const MIN_FILL_MS = 3_000;

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * True when the submission looks automated: the honeypot was filled in, the start time
 * is missing or invalid, or the form was submitted faster than a person could fill it.
 */
export function looksAutomated(honeypot: unknown, startedAtRaw: unknown, now = Date.now()): boolean {
  if (typeof honeypot === "string" && honeypot.trim() !== "") return true;
  const startedAt = typeof startedAtRaw === "string" ? Number(startedAtRaw) : NaN;
  if (!Number.isFinite(startedAt)) return true;
  const elapsed = now - startedAt;
  // Negative elapsed or more than a day old means the value was forged or replayed.
  if (elapsed < MIN_FILL_MS || elapsed > 24 * 60 * 60 * 1000) return true;
  return false;
}

/* ---------------------------------------------------------------- rate limit */

type Bucket = { hits: number[] };
const buckets = new Map<string, Bucket>();

/**
 * Sliding-window limit per key (e.g. "careers:<ip>"). In-memory, so on serverless hosts each
 * warm instance keeps its own count: it stops bursts from one source but is not a hard global cap.
 */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);
  if (bucket.hits.length >= limit) {
    buckets.set(key, bucket);
    return false;
  }
  bucket.hits.push(now);
  buckets.set(key, bucket);

  // Keep memory bounded on long-lived instances.
  if (buckets.size > 5_000) {
    for (const [k, b] of buckets) {
      if (b.hits.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return true;
}

/* ----------------------------------------------------------------- turnstile */

export type TurnstileResult = { ok: true } | { ok: false; reason: string };

/**
 * Verifies a Cloudflare Turnstile token. When TURNSTILE_SECRET_KEY is not set, verification is
 * skipped (so local dev and deploys before the keys are added keep working) and a warning is logged.
 */
export async function verifyTurnstile(token: unknown, ip: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    console.warn("[botProtection] TURNSTILE_SECRET_KEY not set; skipping captcha check");
    return { ok: true };
  }
  if (typeof token !== "string" || !token) {
    return { ok: false, reason: "missing-token" };
  }

  const body = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8_000);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: ac.signal,
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (data.success) return { ok: true };
    return { ok: false, reason: (data["error-codes"] ?? []).join(",") || "failed" };
  } catch (e) {
    console.error("[botProtection] turnstile verify error", e);
    return { ok: false, reason: "verify-error" };
  } finally {
    clearTimeout(timer);
  }
}

/* -------------------------------------------------------------- resume files */

const RESUME_EXTENSIONS = new Set(["pdf", "doc", "docx"]);

/**
 * Checks the resume is really a PDF or Word file: by extension and by its first bytes,
 * so a renamed executable or script is rejected.
 */
export function isAllowedResume(fileName: string, bytes: Uint8Array): boolean {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  if (!RESUME_EXTENSIONS.has(ext)) return false;

  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (ext === "pdf") return startsWith([0x25, 0x50, 0x44, 0x46]); // %PDF
  if (ext === "docx") return startsWith([0x50, 0x4b, 0x03, 0x04]); // ZIP container
  // Legacy .doc: OLE compound file.
  return startsWith([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
}
