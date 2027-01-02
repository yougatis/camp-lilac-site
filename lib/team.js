// Team booking page (Gatis, 17 Dec 2026): shared helpers for the staff-only functions in functions/api/team/.
// The page keeps no bookings of its own. Everything is read from and written to Beds24 (API v2), which is the master
// calendar for Booking.com, Airbnb and Expedia.
//
// Needs in Cloudflare (set by Gatis, never by code):
//   TEAM_PASSWORD  secret, at least 12 characters: the team's shared password for /team/booking
//   TEAM_KV        KV namespace binding: holds the Beds24 refresh token, the cached access token, login attempt
//                  counters and the "already saved" markers that stop a retry from creating a second booking.
// Without both, every endpoint here refuses.

export const PROPERTY_ID = 375296;
// Beds24 room types and their units. Unit ids are 1..n in Beds24, in this order.
export const ROOMS = [
  { id: 772477, name: 'Mountain View Cabin', group: 'Cabins', price: 200, max: 2, units: ['MV Cabin'] },
  { id: 772478, name: 'Jungle Cabin', group: 'Cabins', price: 150, max: 2, units: ['Jungle Cabin'] },
  { id: 772479, name: 'Luxury Mountain View Tent', group: 'Luxury Mountain View Tents', price: 120, max: 2, units: ['MV Tent 1', 'MV Tent 2'] },
  { id: 772480, name: 'Luxury Jungle Tent', group: 'Luxury Jungle Tents', price: 110, max: 2, units: ['Jungle Tent 1', 'Jungle Tent 2', 'Jungle Tent 3'] },
  { id: 772481, name: 'Luxury Family Tent', group: 'Luxury Family Tents', price: 200, max: 4, units: ['Family Tent 1', 'Family Tent 2', 'Family Tent 3'] },
];
export const STAFF = ['Mercy', 'Saitoti', 'Gatis', 'Isaya', 'Other'];
export const MEALS = ['Breakfast', 'Half board', 'Full board'];
export const SOURCES = ['Safari company', 'WhatsApp', 'Walk-in', 'Website', 'Phone', 'Other'];

const API = 'https://beds24.com/api/v2';
const COOKIE = 'cl_team';
const SESSION_DAYS = 30;
const enc = new TextEncoder();

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...headers } });

export const configured = (env) => String(env.TEAM_PASSWORD || '').length >= 12 && !!env.TEAM_KV;

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function hmac(secret, text) {
  const raw = await crypto.subtle.digest('SHA-256', enc.encode('cl-team-session:' + secret));
  const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
// Compare without leaking where the first difference is.
export async function same(a, b) {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(String(a))), crypto.subtle.digest('SHA-256', enc.encode(String(b)))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}

export async function sessionCookie(env) {
  const exp = Date.now() + SESSION_DAYS * 86400000;
  const sig = await hmac(env.TEAM_PASSWORD, String(exp));
  return `${COOKIE}=${exp}.${sig}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export async function loggedIn(request, env) {
  if (!configured(env)) return false;
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([A-Za-z0-9_-]+)`));
  if (!m || Number(m[1]) < Date.now()) return false;
  return same(m[2], await hmac(env.TEAM_PASSWORD, m[1]));
}

// A browser sends Origin on every POST; it must be this site. Stops other sites from posting with the team's cookie.
export function sameOrigin(request) {
  const o = request.headers.get('Origin');
  if (!o) return false;
  try { return new URL(o).host === new URL(request.url).host; } catch { return false; }
}

// Guard for every staff endpoint: refuses by default.
export async function guard(request, env, { post = false } = {}) {
  if (!configured(env)) return json({ error: 'The team page is not set up yet.' }, 503);
  if (post && !sameOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  if (!(await loggedIn(request, env))) return json({ error: 'Please log in.', login: true }, 401);
  return null;
}

// Login attempts per visitor address: 8 wrong tries, then a 15 minute pause.
export async function tooManyTries(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const n = Number((await env.TEAM_KV.get('fail:' + ip)) || 0);
  return { blocked: n >= 8, ip, n };
}
export const countFail = (env, ip, n) => env.TEAM_KV.put('fail:' + ip, String(n + 1), { expirationTtl: 900 });

// ---- Beds24 ----
export const connected = async (env) => !!(await env.TEAM_KV.get('b24:refresh'));

// Swap a one-time invite code (made by Gatis in Beds24) for the long-lived refresh token and keep it in KV.
// The token is never sent to the browser and never logged.
export async function connect(env, code) {
  const res = await fetch(`${API}/authentication/setup`, { headers: { accept: 'application/json', code: String(code).trim() } });
  const d = await res.json().catch(() => ({}));
  if (!res.ok || !d.refreshToken) return { ok: false, error: d.error || `Beds24 did not accept the code (${res.status}).` };
  await env.TEAM_KV.put('b24:refresh', d.refreshToken);
  if (d.token) await env.TEAM_KV.put('b24:access', d.token, { expirationTtl: Math.max(60, Number(d.expiresIn || 3600) - 300) });
  return { ok: true };
}

async function accessToken(env, fresh = false) {
  if (!fresh) {
    const t = await env.TEAM_KV.get('b24:access');
    if (t) return t;
  }
  const refresh = await env.TEAM_KV.get('b24:refresh');
  if (!refresh) throw new Error('Beds24 is not connected yet.');
  const res = await fetch(`${API}/authentication/token`, { headers: { accept: 'application/json', refreshToken: refresh } });
  const d = await res.json().catch(() => ({}));
  if (!res.ok || !d.token) throw new Error(`Beds24 login failed (${res.status}).`);
  await env.TEAM_KV.put('b24:access', d.token, { expirationTtl: Math.max(60, Number(d.expiresIn || 3600) - 300) });
  return d.token;
}

// One call to Beds24. Retries once with a new access token if the cached one was rejected.
export async function b24(env, path, { method = 'GET', query, body } = {}) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(query || {})) {
    if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(k, x));
    else if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await accessToken(env, attempt === 1);
    const res = await fetch(url, { method, headers: { accept: 'application/json', token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401 && attempt === 0) continue;
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data, cost: res.headers.get('x-request-cost'), left: res.headers.get('x-five-min-limit-remaining') };
  }
  return { ok: false, status: 401, data: null };
}

// All bookings of the property that touch the nights from..to (YYYY-MM-DD), every page.
export async function bookingsBetween(env, from, to) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await b24(env, '/bookings', { query: { propertyId: PROPERTY_ID, arrivalTo: to, departureFrom: from, status: ['confirmed', 'new', 'request', 'black', 'inquiry'], includeInfoItems: true, page } });
    if (!r.ok) throw new Error(`Beds24 did not send the bookings (${r.status}).`);
    out.push(...(r.data?.data || []));
    if (!r.data?.pages?.nextPageExists) break;
  }
  return out;
}

// All bookings made (reserved) on or after a day, newest first, cancelled ones included.
// Bookings cancelled since a date (any booking, also ones made long before): Beds24 marks them modified when cancelled.
export async function bookingsCancelledSince(env, from) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await b24(env, '/bookings', { query: { propertyId: PROPERTY_ID, modifiedFrom: from + 'T00:00:00', status: ['cancelled'], includeInfoItems: true, page } });
    if (!r.ok) throw new Error(`Beds24 did not send the bookings (${r.status}).`);
    out.push(...(r.data?.data || []));
    if (!r.data?.pages?.nextPageExists) break;
  }
  return out;
}
export async function bookingsMadeSince(env, from) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await b24(env, '/bookings', { query: { propertyId: PROPERTY_ID, bookingTimeFrom: from + 'T00:00:00', status: ['confirmed', 'new', 'request', 'black', 'inquiry', 'cancelled'], includeInfoItems: true, page } });
    if (!r.ok) throw new Error(`Beds24 did not send the bookings (${r.status}).`);
    out.push(...(r.data?.data || []));
    if (!r.data?.pages?.nextPageExists) break;
  }
  return out;
}

// The camp's own booking number, continuing the old Google Sheet (its last one was 701). One number per booking,
// shared by all its rooms. Kept in KV and written into the Beds24 field custom2.
const FIRST_NUMBER = 702;
export async function nextNumber(env) {
  const n = Math.max(FIRST_NUMBER, Number((await env.TEAM_KV.get('number')) || 0) + 1);
  await env.TEAM_KV.put('number', String(n));
  return n;
}

// Bookings that arrive by themselves (Booking.com, Airbnb, Expedia) get the next camp number the first time the page
// sees them. Only bookings made after the bulk load of 16-17 Dec 2026, a few per request, never cancelled or closed ones.
export const NUMBER_FROM = '2026-12-17T15:20:00';
export async function ensureNumbers(env, list) {
  const todo = list.filter((b) => !b.custom2 && !['black', 'cancelled'].includes(b.status) && String(b.bookingTime || '') >= NUMBER_FROM)
    .sort((a, b) => String(a.bookingTime).localeCompare(String(b.bookingTime))).slice(0, 8);
  if (!todo.length) return;
  const groups = new Map(); // rooms of one group booking share a number
  for (const b of todo) {
    const key = b.masterId || b.id;
    if (!groups.has(key)) {
      const sibling = list.find((x) => (x.masterId || x.id) === key && x.custom2);
      groups.set(key, sibling ? String(sibling.custom2) : String(await nextNumber(env)));
    }
    b.custom2 = groups.get(key);
  }
  await b24(env, '/bookings', { method: 'POST', body: todo.map((b) => ({ id: b.id, custom2: b.custom2 })) });
}

export const PAY = { paid: 'Paid', part: 'Part paid', none: '' };

export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
export const addDays = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
export const nightsBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
export const clean = (s, max = 120) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, max);

// What the browser gets for one Beds24 booking: only what the calendar needs.
// How the guest pays (Gatis, 19 Dec 2026): 'platform' = already paid to the booking site, nothing to collect at the camp;
// 'camp' = booked on a platform but pays at the camp; 'direct' = pays us directly (WhatsApp, safari company, walk-in);
// 'unknown' = platform booking where Beds24 does not say. The team can set it by hand (Beds24 custom4), which always wins.
export const PAY_WAYS = ['platform', 'camp', 'direct'];
export function payWay(b, source) {
  const set = String(b.custom4 || '').toLowerCase();
  if (PAY_WAYS.includes(set)) return set;
  if (source === 'Airbnb') return 'platform';
  const info = (b.infoItems || []).map((i) => String(i.code || '') + ' ' + String(i.text || '')).join(' ');
  // Booking.com puts the payment note in comments: "Collect payment from guests at your property" or "You have received a virtual credit card".
  const text = info + ' ' + String(b.apiMessage || '') + ' ' + String(b.comments || '');
  if (source === 'Expedia') return /HOTELCOLLECT|hotel collect/i.test(text) ? 'camp' : /EXPEDIACOLLECT|expedia collect/i.test(text) ? 'platform' : 'unknown';
  if (source === 'Booking.com') {
    if (/BOOKINGCOMVIRTCARD|virtual credit card/i.test(text)) return 'platform';
    if (/collect payment from guests? at your property|pay(ment)?s? at (the )?property|payment collect(ed)? by (the )?property|hotel collect/i.test(text)) return 'camp';
    if (/paid online|prepaid|payments by booking|virtual (credit )?card|\bVCC\b|booking\.com collect/i.test(text)) return 'platform';
    return 'unknown';
  }
  return 'direct';
}
export function slim(b) {
  const channel = String(b.channel || '').toLowerCase();
  // refererEditable is what the team chose under "Came from"; referer is Beds24's own label ("API" for this page).
  const own = String(b.refererEditable || '');
  const ref = own || (String(b.referer || '') === 'API' ? '' : String(b.referer || ''));
  const all = (channel + ' ' + String(b.referer || '') + ' ' + own).toLowerCase();
  const source = /booking\.com|bookingcom/.test(all) ? 'Booking.com' : /airbnb/.test(all) ? 'Airbnb' : /expedia/.test(all) ? 'Expedia' : ref || 'Direct';
  const way = b.status === 'black' ? '' : payWay(b, source);
  // Expedia: Beds24's price is the room before tax; the full amount the guest paid is in the EXPEDIACOLLECT / HOTELCOLLECT line ("BankTransfer 90 USD NET").
  let price = Number(b.price) || 0;
  // Booking.com city tax (10% of the price before 18% VAT). The guest pays it, so the full total must include it once.
  // - Bookings loaded in bulk on 16-17 Dec 2026 ("Import Existing Bookings"): Beds24 has the price WITHOUT city tax and
  //   no commission, so the tax is added here.
  // - Bookings that arrive by themselves since then: Beds24's price is Booking.com's "Total room price", which ALREADY
  //   includes the city tax, and Beds24 also has the commission. Nothing is added (checked 2 Jan 2027 on #721: US$262.80
  //   + US$22.27 city tax = US$285.07 on Booking.com; the page used to show US$309.23).
  let cityTax = 0;
  if (source === 'Booking.com' && price > 0) {
    // Two separate signs that the tax is already inside, so one missing field cannot bring the mistake back:
    // Beds24 has Booking.com's commission, or the booking arrived after the bulk load.
    if (Number(b.commission) > 0 || String(b.bookingTime || '') >= NUMBER_FROM) cityTax = Math.round((price - price / (1 + 0.10 / 1.18)) * 100) / 100;
    else { cityTax = Math.round((price / 1.18) * 0.10 * 100) / 100; price = Math.round((price + cityTax) * 100) / 100; }
  }
  if (source === 'Expedia') {
    const line = (b.infoItems || []).find((i) => /EXPEDIACOLLECT|HOTELCOLLECT/i.test(String(i.code || '')));
    const m = line && String(line.text || '').match(/(\d+(?:\.\d+)?)\s*USD/i);
    if (m && Number(m[1]) > price) price = Number(m[1]);
  }
  return {
    id: b.id, masterId: b.masterId || null, roomId: b.roomId, unitId: Number(b.unitId) || 0, status: b.status,
    arrival: b.arrival, departure: b.departure, numAdult: b.numAdult || 0, numChild: b.numChild || 0,
    name: [b.firstName, b.lastName].filter(Boolean).join(' ').trim() || b.company || (b.status === 'black' ? 'Closed' : 'Guest'),
    company: b.company || '', phone: b.phone || b.mobile || '', email: b.email || '', price, deposit: Number(b.deposit) || 0,
    meal: b.custom1 || '', notes: b.notes || '', source, fromPlatform: ['Booking.com', 'Airbnb', 'Expedia'].includes(source),
    number: String(b.custom2 || ''), booked: b.bookingTime || '',
    // Paid: ticked by the team (kept in Beds24 custom3). Airbnb guests always pay Airbnb when they book.
    // pay: 'paid', 'part' (partially paid) or ''. Kept in Beds24 custom3 as "Paid" / "Part paid".
    pay: b.custom3 === 'Paid' || way === 'platform' ? 'paid' : b.custom3 === 'Part paid' ? 'part' : '',
    paid: b.custom3 === 'Paid' || way === 'platform', paidAuto: way === 'platform' && b.custom3 !== 'Paid',
    payWay: way, ref: String(b.apiReference || ''), commission: Number(b.commission) || 0, cityTax,
  };
}

// Booking sites sell a room TYPE, so their bookings can arrive without a tent number.
// pickUnit: the lowest-numbered tent of that type that is free for the whole stay (0 when none is).
export function pickUnit(b, others) {
  const room = ROOMS.find((r) => r.id === Number(b.roomId));
  if (!room) return 0;
  const taken = new Set(others
    .filter((o) => o.id !== b.id && Number(o.roomId) === room.id && Number(o.unitId) > 0 && !['cancelled', 'inquiry'].includes(o.status) && o.arrival < b.departure && o.departure > b.arrival)
    .map((o) => Number(o.unitId)));
  for (let u = 1; u <= room.units.length; u++) if (!taken.has(u)) return u;
  return 0;
}
// ensureUnits: gives every booking in the list that has no tent the first free one, and saves it in Beds24.
// Only the tent inside the same room type is set, so nothing changes on the booking sites.
export async function ensureUnits(env, list) {
  const todo = list.filter((b) => !(Number(b.unitId) > 0) && ['confirmed', 'new', 'request'].includes(b.status))
    .sort((a, b) => String(a.bookingTime || '').localeCompare(String(b.bookingTime || ''))).slice(0, 6);
  for (const b of todo) {
    // Look at the booking's whole stay, which can reach outside the days the page is showing.
    const around = await bookingsBetween(env, b.arrival, b.departure);
    const unit = pickUnit(b, around);
    if (!unit) continue;
    const r = await b24(env, '/bookings', { method: 'POST', body: [{ id: b.id, unitId: unit }] });
    if (r.ok && r.data?.[0]?.success !== false) b.unitId = unit;
  }
}
