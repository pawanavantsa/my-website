/**
 * Confirms a Google ID token from the "Fill with Google" button via Google's tokeninfo endpoint
 * (Google checks the signature and expiry), then checks it was issued for this site's client ID.
 * Returns the verified email, or null when the token is missing, invalid or for another app.
 */
export async function verifyGoogleEmail(credential: unknown): Promise<string | null> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
  if (!clientId || typeof credential !== "string" || credential.length < 20 || credential.length > 4096) {
    return null;
  }

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 5_000);
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { signal: ac.signal, cache: "no-store" },
    );
    if (!res.ok) return null;
    const info = (await res.json()) as {
      aud?: string;
      iss?: string;
      email?: string;
      email_verified?: string | boolean;
    };
    const issuerOk = info.iss === "accounts.google.com" || info.iss === "https://accounts.google.com";
    const verified = info.email_verified === true || info.email_verified === "true";
    if (info.aud !== clientId || !issuerOk || !verified || !info.email) return null;
    return info.email.toLowerCase();
  } catch (e) {
    console.error("[googleIdentity] verify error", e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
