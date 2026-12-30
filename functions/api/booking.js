// Website booking requests -> Google Apps Script in the info@camp-lilac.com Google account.
// The script saves each request as a row in the sheet "Camp Lilac - Website booking requests"
// and emails it to info@camp-lilac.com. Its URL is kept in the Cloudflare variable BOOKING_SCRIPT_URL.
import { addSafariRequest, wantsSafari } from '../../lib/store.js';
const FIELDS = ['name', 'email', 'phone', 'country', 'checkin', 'checkout', 'adults', 'children', 'room', 'safari', 'offer', 'arrival', 'message', 'source', 'source_detail'];
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Safari-page forms have a required tick "I agree to the terms and privacy policy" (Gatis, 22 Dec 2026); the privacy
// policy says requests are shared with Meta to measure ads. With that tick we send the Lead to Meta's Conversions API
// here, so it counts even when the visitor declined the cookie banner. The thank-you page sends the same event id
// from the browser (when cookies were accepted), and Meta keeps one.
async function sendLeadToMeta(request, env, d, clean) {
  const token = env.META_CAPI_TOKEN;
  if (!token) return;
  const user_data = {
    client_ip_address: request.headers.get('CF-Connecting-IP') || '',
    client_user_agent: request.headers.get('User-Agent') || '',
    em: [await sha256(clean.email.toLowerCase())],
  };
  const digits = clean.phone.replace(/\D/g, '');
  if (digits.length >= 7) user_data.ph = [await sha256(digits)];
  const first = clean.name.split(/\s+/)[0];
  if (first) user_data.fn = [await sha256(first.toLowerCase())];
  if (d.fbp) user_data.fbp = String(d.fbp).slice(0, 100);
  if (d.fbc) user_data.fbc = String(d.fbc).slice(0, 200);
  const cc = request.headers.get('CF-IPCountry');
  if (cc && cc.length === 2) user_data.country = [await sha256(cc.toLowerCase())];
  const event = {
    event_name: 'Lead',
    event_time: Math.floor(Date.now() / 1000),
    event_id: String(d.lead_id || crypto.randomUUID()).slice(0, 100),
    event_source_url: String(d.page_url || request.headers.get('Referer') || '').slice(0, 500),
    action_source: 'website',
    user_data,
    custom_data: { content_name: 'booking-request' },
  };
  try {
    await fetch('https://graph.facebook.com/v21.0/1131227682887375/events', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [event], access_token: token }),
    });
  } catch {}
}

export async function onRequestPost({ request, env, waitUntil }) {
  const url = env.BOOKING_SCRIPT_URL;
  if (!url) return json({ ok: false, error: 'not-configured' }, 503);
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: 'bad-request' }, 400); }
  if (d.website) return json({ ok: true }); // honeypot: bots get a fake success
  const clean = {};
  for (const k of FIELDS) clean[k] = String(d[k] ?? '').trim().slice(0, k === 'message' ? 2000 : 200);
  if (!clean.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email) || !clean.checkin || !clean.phone || !clean.country) {
    return json({ ok: false, error: 'missing-fields' }, 400);
  }
  // Same checks as the form: no past dates, check-out after check-in, no more guests than the camp sleeps (26).
  const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const yesterday = new Date(Date.now() - 36 * 3600 * 1000).toISOString().slice(0, 10); // slack for time zones
  const adults = parseInt(clean.adults, 10) || 0;
  const kids = parseInt((clean.children.match(/\d+/) || ['0'])[0], 10) || 0;
  if (!isDate(clean.checkin) || clean.checkin < yesterday || (clean.checkout && (!isDate(clean.checkout) || clean.checkout <= clean.checkin))) {
    return json({ ok: false, error: 'invalid-dates' }, 400);
  }
  if (adults < 1 || adults > 26 || kids > 26 || adults + kids > 26) {
    return json({ ok: false, error: 'invalid-guests' }, 400);
  }
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(clean) });
    const out = await r.json().catch(() => ({}));
    // Safari requests also go into the team page's Safari tab (Gatis, 30 Dec 2026). Never lets a guest's request fail.
    if (out.ok && wantsSafari(clean.safari)) {
      const p2 = addSafariRequest(env, clean).catch(() => {});
      if (waitUntil) waitUntil(p2); else await p2;
    }
    if (out.ok && d.agree === 'yes') {
      const p = sendLeadToMeta(request, env, d, clean);
      if (waitUntil) waitUntil(p); else await p;
    }
    return out.ok ? json({ ok: true }) : json({ ok: false, error: 'script' }, 502);
  } catch {
    return json({ ok: false, error: 'network' }, 502);
  }
}
