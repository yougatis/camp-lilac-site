// Website booking requests -> Google Apps Script in the info@camp-lilac.com Google account.
// The script saves each request as a row in the sheet "Camp Lilac - Website booking requests"
// and emails it to info@camp-lilac.com. Its URL is kept in the Cloudflare variable BOOKING_SCRIPT_URL.
const FIELDS = ['name', 'email', 'phone', 'country', 'checkin', 'checkout', 'adults', 'children', 'room', 'safari', 'offer', 'arrival', 'message', 'source', 'source_detail'];
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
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
    return out.ok ? json({ ok: true }) : json({ ok: false, error: 'script' }, 502);
  } catch {
    return json({ ok: false, error: 'network' }, 502);
  }
}
