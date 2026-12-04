// Visitor location → "Coming soon to <your area>".
//
// 1. The browser asks the visitor for permission (navigator.geolocation).
// 2. The coordinates are turned into a place name with BigDataCloud's free client-side
//    reverse-geocoding endpoint (no API key, made for calling from browsers).
// 3. We work out how far they are from the launch area, so the message can say
//    "you're in our first zone" or "we're coming to <city> soon".
//
// Only the place name (never the coordinates) is sent with a waitlist signup.

export const LAUNCH = { name: 'Nallasopara', lat: 19.417, lng: 72.819, radiusKm: 5 };

const CACHE_KEY = 'urbanwash.place';

function km(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function cachedPlace() {
  try {
    return JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
  } catch {
    return null;
  }
}

/** Has the visitor already allowed location for this site? ('granted' | 'prompt' | 'denied' | 'unknown') */
export async function permissionState() {
  try {
    const s = await navigator.permissions?.query({ name: 'geolocation' });
    return s?.state ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

function position() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(Object.assign(new Error('unsupported'), { code: 'unsupported' }));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(Object.assign(new Error(e.message), { code: e.code === 1 ? 'denied' : 'unavailable' })),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

const GEO = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

// With coordinates: names that spot. Without: BigDataCloud falls back to the visitor's
// IP address, which gives the town without any permission prompt.
async function lookup(pos) {
  const q = pos ? `?latitude=${pos.lat.toFixed(4)}&longitude=${pos.lng.toFixed(4)}&localityLanguage=en` : '?localityLanguage=en';
  const r = await fetch(GEO + q);
  if (!r.ok) throw Object.assign(new Error('lookup failed'), { code: 'unavailable' });
  const d = await r.json();
  const area = d.locality || d.city || d.principalSubdivision || '';
  if (!area) throw Object.assign(new Error('no place'), { code: 'unavailable' });
  const city = d.city && d.city !== area ? d.city : d.principalSubdivision && d.principalSubdivision !== area ? d.principalSubdivision : '';
  const at = pos ?? { lat: d.latitude, lng: d.longitude };
  const distanceKm = Number.isFinite(at.lat) ? Math.round(km(at, LAUNCH) * 10) / 10 : null;
  const place = {
    area,
    city,
    country: d.countryName || '',
    distanceKm,
    inLaunchZone: distanceKm !== null && distanceKm <= LAUNCH.radiusKm,
    precise: !!pos,
  };
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(place));
  } catch {
    /* ignore */
  }
  return place;
}

/** Rough area from the visitor's connection. No prompt. */
export const locateByNetwork = () => lookup(null);

/** Exact area from the device's location. The browser asks the visitor first. */
export async function locateByDevice() {
  return lookup(await position());
}
