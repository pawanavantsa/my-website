import { after, NextResponse } from "next/server";
import {
  validateEmail,
  validateLinkedIn,
  validateOptionalUrl,
  validatePhone,
  validateRequiredText,
  validateYearsExperience,
} from "@/lib/formValidation";
import {
  HONEYPOT_FIELD,
  STARTED_AT_FIELD,
  clientIp,
  isAllowedResume,
  looksAutomated,
  rateLimit,
  verifyTurnstile,
} from "@/lib/botProtection";
import { CAREERS_SOURCE_OTHER, careerSourceOptions } from "@/lib/careers-jobs";
import { verifyGoogleEmail } from "@/lib/googleIdentity";
import { getMailConfig } from "@/lib/mail";
import { ingestFormRow } from "@/lib/sheetIngest";

const MAX_RESUME_BYTES = 8 * 1024 * 1024; // 8 MB
const RATE_LIMIT = 3; // applications per IP…
const RATE_WINDOW_MS = 60 * 60 * 1000; // …per hour

/**
 * Applications already emailed, by submission id, kept for a day. A retry of the same application
 * (double click, or a resubmit after a slow response) is answered "ok" without a second email.
 * Per instance only; Resend's idempotency key below covers retries that land on another instance.
 */
const SEEN_TTL_MS = 24 * 60 * 60 * 1000;
const seenSubmissions = new Map<string, number>();

function alreadySeen(id: string, now = Date.now()): boolean {
  for (const [k, t] of seenSubmissions) {
    if (now - t > SEEN_TTL_MS) seenSubmissions.delete(k);
    else break; // Map keeps insertion order, so the rest are newer.
  }
  return seenSubmissions.has(id);
}

const SOURCES = new Set<string>(careerSourceOptions);

export async function POST(request: Request) {
  const ip = clientIp(request);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  // Honeypot / too-fast submissions: answer as if accepted so bots don't learn to adapt.
  if (looksAutomated(form.get(HONEYPOT_FIELD), form.get(STARTED_AT_FIELD))) {
    console.warn("[careers] dropped automated submission", ip);
    return NextResponse.json({ ok: true });
  }

  const rawId = form.get("submissionId");
  const submissionId =
    typeof rawId === "string" && /^[A-Za-z0-9-]{8,64}$/.test(rawId) ? rawId : crypto.randomUUID();
  if (alreadySeen(submissionId)) {
    return NextResponse.json({ ok: true });
  }

  const captcha = await verifyTurnstile(form.get("cf-turnstile-response"), ip);
  if (!captcha.ok) {
    console.warn("[careers] captcha failed", ip, captcha.reason);
    return NextResponse.json(
      { error: "Please complete the verification check and try again." },
      { status: 400 },
    );
  }

  // Applicants signed in with Google skip the work-history fields (quick apply). That only
  // counts when Google confirms the token and its email matches the one submitted.
  const submittedEmail = typeof form.get("email") === "string" ? (form.get("email") as string).trim() : "";
  const googleEmail = await verifyGoogleEmail(form.get("googleCredential"));
  const googleVerified = googleEmail !== null && googleEmail === submittedEmail.toLowerCase();

  const workFields = ["employer", "jobTitle", "specialization", "yearsExperience"] as const;
  const required = [
    "fullName",
    "email",
    "phone",
    ...(googleVerified ? [] : workFields),
    "preferredRole",
    "linkedin",
  ];

  const fields: Record<string, string> = {};
  for (const key of workFields) {
    const val = form.get(key);
    fields[key] = typeof val === "string" ? val.trim().slice(0, 200) : "";
  }
  for (const key of required) {
    const val = form.get(key);
    if (typeof val !== "string" || !val.trim()) {
      return NextResponse.json({ error: `Missing field: ${key}` }, { status: 400 });
    }
    fields[key] = val.trim();
  }

  const portfolio =
    typeof form.get("portfolio") === "string" ? (form.get("portfolio") as string).trim() : "";
  const message = typeof form.get("message") === "string" ? (form.get("message") as string).trim() : "";

  const errName = validateRequiredText(fields.fullName, "Full name", 2, 120);
  if (errName) return NextResponse.json({ error: errName }, { status: 400 });

  const errEmail = validateEmail(fields.email);
  if (errEmail) return NextResponse.json({ error: errEmail }, { status: 400 });

  const errPhone = validatePhone(fields.phone);
  if (errPhone) return NextResponse.json({ error: errPhone }, { status: 400 });

  if (!googleVerified) {
    const errEmployer = validateRequiredText(fields.employer, "Employer / organization", 2, 200);
    if (errEmployer) return NextResponse.json({ error: errEmployer }, { status: 400 });

    const errJob = validateRequiredText(fields.jobTitle, "Job title", 2, 120);
    if (errJob) return NextResponse.json({ error: errJob }, { status: 400 });

    const errSpec = validateRequiredText(fields.specialization, "Specialization", 2, 200);
    if (errSpec) return NextResponse.json({ error: errSpec }, { status: 400 });

    const errYears = validateYearsExperience(fields.yearsExperience);
    if (errYears) return NextResponse.json({ error: errYears }, { status: 400 });
  }

  const errRole = validateRequiredText(fields.preferredRole, "Preferred role", 2, 120);
  if (errRole) return NextResponse.json({ error: errRole }, { status: 400 });

  const errLi = validateLinkedIn(fields.linkedin);
  if (errLi) return NextResponse.json({ error: errLi }, { status: 400 });

  const errPf = validateOptionalUrl(portfolio, "Portfolio / GitHub");
  if (errPf) return NextResponse.json({ error: errPf }, { status: 400 });

  const heardFromRaw = typeof form.get("heardFrom") === "string" ? (form.get("heardFrom") as string).trim() : "";
  if (!SOURCES.has(heardFromRaw)) {
    return NextResponse.json({ error: "Please tell us how you found this job." }, { status: 400 });
  }
  let heardFrom = heardFromRaw;
  if (heardFromRaw === CAREERS_SOURCE_OTHER) {
    const other =
      typeof form.get("heardFromOther") === "string" ? (form.get("heardFromOther") as string).trim() : "";
    const errOther = validateRequiredText(other, "Where you found this job", 2, 120);
    if (errOther) return NextResponse.json({ error: errOther }, { status: 400 });
    heardFrom = `Other: ${other}`;
  }

  if (message.length > 4000) {
    return NextResponse.json({ error: "Notes must be at most 4000 characters." }, { status: 400 });
  }

  const resume = form.get("resume");
  if (!(resume instanceof File)) {
    return NextResponse.json({ error: "Resume file is required." }, { status: 400 });
  }
  if (resume.size === 0) {
    return NextResponse.json({ error: "Resume file is empty." }, { status: 400 });
  }
  if (resume.size > MAX_RESUME_BYTES) {
    return NextResponse.json({ error: "Resume exceeds maximum size (8 MB)." }, { status: 413 });
  }

  const buffer = Buffer.from(await resume.arrayBuffer());
  if (!isAllowedResume(resume.name, buffer)) {
    return NextResponse.json(
      { error: "Resume must be a PDF or Word document (.pdf, .doc, .docx)." },
      { status: 415 },
    );
  }

  // Counted only once a submission is otherwise valid, so typo retries don't use up the limit.
  if (!rateLimit(`careers:${ip}`, RATE_LIMIT, RATE_WINDOW_MS)) {
    console.warn("[careers] rate limited", ip);
    return NextResponse.json(
      { error: "Too many applications from your network. Please try again in an hour." },
      { status: 429 },
    );
  }

  const mail = getMailConfig();
  if (!mail.ok) {
    return NextResponse.json({ error: mail.message }, { status: 503 });
  }

  const safeName = resume.name.replace(/[^\w.\-()+ ]/g, "_").slice(0, 180) || "resume";

  const html = `
    <h2>Careers application</h2>
    <p><strong>Name:</strong> ${escapeHtml(fields.fullName)}</p>
    <p><strong>Email:</strong> ${escapeHtml(fields.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(fields.phone)}</p>
    <p><strong>Current employer:</strong> ${fields.employer ? escapeHtml(fields.employer) : "—"}</p>
    <p><strong>Current title:</strong> ${fields.jobTitle ? escapeHtml(fields.jobTitle) : "—"}</p>
    <p><strong>Specialization:</strong> ${fields.specialization ? escapeHtml(fields.specialization) : "—"}</p>
    <p><strong>Years of experience:</strong> ${fields.yearsExperience ? escapeHtml(fields.yearsExperience) : "—"}</p>
    <p><strong>Preferred role:</strong> ${escapeHtml(fields.preferredRole)}</p>
    <p><strong>LinkedIn:</strong> ${escapeHtml(fields.linkedin)}</p>
    <p><strong>Portfolio / GitHub:</strong> ${portfolio ? escapeHtml(portfolio) : "—"}</p>
    <p><strong>How they found this job:</strong> ${escapeHtml(heardFrom)}</p>
    <p><strong>Email confirmed with Google:</strong> ${googleVerified ? "Yes (quick apply: work details not asked)" : "No"}</p>
    ${
      message
        ? `<p><strong>Notes:</strong></p><pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(message)}</pre>`
        : ""
    }
  `;

  // Resend ignores a repeat of the same idempotency key for 24 hours, so a retried
  // application never produces a second email.
  const { error } = await mail.resend.emails.send(
    {
      from: mail.from,
      to: mail.to,
      replyTo: fields.email,
      subject: `[Xeroura website] Careers: ${fields.fullName} — ${fields.preferredRole}`,
      html,
      attachments: [{ filename: safeName, content: buffer }],
    },
    { idempotencyKey: `careers-${submissionId}` },
  );

  if (error) {
    return NextResponse.json(
      { error: "Could not send application. Please try again later." },
      { status: 502 },
    );
  }

  seenSubmissions.set(submissionId, Date.now());

  // Write the sheet row after the response is sent. The Apps Script call can take several
  // seconds; waiting on it made slow submissions time out and get resubmitted as duplicates.
  const submittedAt = new Date().toISOString();
  after(() => ingestFormRow({
    form: "careers",
    submittedAt,
    fullName: fields.fullName,
    email: fields.email,
    phone: fields.phone,
    employer: fields.employer,
    jobTitle: fields.jobTitle,
    specialization: fields.specialization,
    yearsExperience: fields.yearsExperience,
    preferredRole: fields.preferredRole,
    linkedin: fields.linkedin,
    portfolio,
    message,
    resumeFileName: safeName,
    heardFrom,
    googleVerified: googleVerified ? "yes" : "no",
    submissionId,
  }));

  return NextResponse.json({ ok: true });
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
