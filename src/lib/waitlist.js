// Where waitlist sign-ups are sent.
// Set VITE_WAITLIST_URL in .env (or in Vercel's environment variables) to the
// endpoint that should receive them. It gets a POST with a JSON body:
//   { name, phone, email, locality, services: [...], source, submittedAt }
// The body is sent as text/plain so a Google Apps Script web app can accept it
// without a CORS preflight.
const ENDPOINT = import.meta.env.VITE_WAITLIST_URL;

export const isWaitlistConfigured = Boolean(ENDPOINT);

export async function joinWaitlist(entry) {
  const payload = {
    ...entry,
    source: typeof window !== 'undefined' ? window.location.pathname : '',
    submittedAt: new Date().toISOString(),
  };

  if (!ENDPOINT) {
    console.warn('[waitlist] VITE_WAITLIST_URL is not set; this sign-up was not saved.', payload);
    await new Promise((r) => setTimeout(r, 500));
    return;
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Waitlist request failed (${res.status})`);
}
