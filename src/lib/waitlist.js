// Waitlist submission — front end only.
//
// There is no backend yet. If VITE_WAITLIST_ENDPOINT is set (Formspree, Google Apps Script,
// Make/Zapier webhook, Getform, Basin…), each signup is POSTed there as JSON.
// If it is NOT set, signups are only stored in this visitor's browser (localStorage),
// which means YOU WILL NOT RECEIVE THEM. Set the endpoint before running ads.

const ENDPOINT = import.meta.env.VITE_WAITLIST_ENDPOINT;
const STORE_KEY = 'urbanwash.waitlist.v2'; // v2: signups now include a mobile number
const UTM_KEY = 'urbanwash.utm';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Remember the ad's utm_* / fbclid / gclid from the landing URL for this visit. */
export function captureAttribution() {
  try {
    const p = new URLSearchParams(window.location.search);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
    const found = Object.fromEntries(keys.filter((k) => p.get(k)).map((k) => [k, p.get(k)]));
    if (Object.keys(found).length) sessionStorage.setItem(UTM_KEY, JSON.stringify(found));
  } catch {
    /* storage blocked — ignore */
  }
}

function attribution() {
  try {
    return JSON.parse(sessionStorage.getItem(UTM_KEY) || '{}');
  } catch {
    return {};
  }
}

export function savedSignup() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
  } catch {
    return null;
  }
}

export async function joinWaitlist({ email, phone, interests = [], source = 'landing', area }) {
  const entry = {
    email: email.trim().toLowerCase(),
    phone,
    interests,
    source,
    area,
    page: window.location.pathname,
    referrer: document.referrer || undefined,
    ...attribution(),
    createdAt: new Date().toISOString(),
  };

  if (ENDPOINT) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(entry),
    });
    if (!res.ok) throw new Error('We could not save your email. Please try again.');
  } else if (import.meta.env.DEV) {
    console.warn('[waitlist] VITE_WAITLIST_ENDPOINT is not set; signup kept in this browser only.', entry);
  }

  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ email: entry.email, createdAt: entry.createdAt }));
  } catch {
    /* ignore */
  }
  return entry;
}
