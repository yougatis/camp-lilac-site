// Team booking page: the Safari tab (Gatis, 30 Dec 2026).
// Safari requests (from the website form, the old requests sheet, or typed by hand) and confirmed safaris.
// A safari is "confirmed" when it is tied to a booking in the calendar (the deposit came in).
// Staff type the safari revenue, the safari expenses and a summary of the expenses; profit and totals show only on the owner page.
// Money rule: "revenue" is everything the guest pays for the safari, rooms included. It is kept equal to the price of the
// calendar booking, so the money page counts it once.
import { db, addSafariRequest } from '../../../lib/store.js';
import { json, guard, b24, bookingsBetween, addDays, clean, isDate, STAFF, PROPERTY_ID } from '../../../lib/team.js';

const money = (v) => (v === '' || v == null ? null : Math.max(0, Math.round(Number(v) * 100) / 100) || 0);
const ids = (s) => { try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a.map(Number).filter(Boolean) : []; } catch { return []; } };
const row = (x) => ({
  id: x.id, status: x.status, origin: x.origin, receivedAt: x.received_at, name: x.name, email: x.email, phone: x.phone, country: x.country,
  from: x.date_from, to: x.date_to, adults: x.adults, children: x.children, package: x.package, arriving: x.arriving, notes: x.notes, source: x.source,
  number: x.booking_number, bookingIds: ids(x.booking_ids), revenue: x.revenue, roomPart: x.room_part, expenses: x.expenses, expensesNote: x.expenses_note, staff: x.staff,
});

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const d = await db(env);
  if (!d) return json({ error: 'The safari list is not switched on yet.' }, 503);
  const { results } = await d.prepare('SELECT * FROM safaris WHERE deleted_at IS NULL ORDER BY received_at DESC LIMIT 500').all();
  return json({ safaris: (results || []).map(row) });
}

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const d = await db(env);
  if (!d) return json({ error: 'The safari list is not switched on yet.' }, 503);
  const b = await request.json().catch(() => ({}));
  const now = new Date().toISOString();
  const staff = STAFF.includes(b.staff) ? b.staff : '';
  const get = async (id) => d.prepare('SELECT * FROM safaris WHERE id = ? AND deleted_at IS NULL').bind(Number(id)).first();

  // ---- add a request by hand (WhatsApp, email, phone) ----
  if (b.action === 'add') {
    if (!staff) return json({ error: 'Choose your name.' }, 400);
    const name = clean(b.name, 120);
    if (!name) return json({ error: 'Write the guest name.' }, 400);
    if (b.from && !isDate(b.from)) return json({ error: 'Check the dates.' }, 400);
    if (b.to && (!isDate(b.to) || (b.from && b.to < b.from))) return json({ error: 'Check the dates.' }, 400);
    const id = await addSafariRequest(env, {
      name, email: clean(b.email, 120), phone: clean(b.phone, 40), country: clean(b.country, 60), checkin: b.from || '', checkout: b.to || '',
      adults: b.adults, children: clean(b.children, 80), safari: clean(b.package, 200) || 'Safari', arrival: clean(b.arriving, 200), message: clean(b.notes, 2000), source: clean(b.source, 60),
    }, { origin: 'manual', staff });
    return json({ ok: true, id });
  }

  // ---- bring in rows from the website requests sheet (one-off; same rows are never added twice) ----
  if (b.action === 'import') {
    const rows = Array.isArray(b.rows) ? b.rows.slice(0, 60) : [];
    let added = 0;
    for (const x of rows) {
      const at = new Date(x.receivedAt);
      if (Number.isNaN(at.getTime()) || !clean(x.name)) continue;
      const id = await addSafariRequest(env, x, { origin: 'sheet', receivedAt: at.toISOString() });
      if (id) added++;
    }
    return json({ ok: true, added, sent: rows.length });
  }

  const s = await get(b.id);
  if (!s) return json({ error: 'Safari not found. Reload the page.' }, 404);

  // ---- change the request details ----
  if (b.action === 'edit') {
    if (b.from && !isDate(b.from)) return json({ error: 'Check the dates.' }, 400);
    if (b.to && (!isDate(b.to) || (b.from && b.to < b.from))) return json({ error: 'Check the dates.' }, 400);
    const name = clean(b.name, 120);
    if (!name) return json({ error: 'Write the guest name.' }, 400);
    await d.prepare('UPDATE safaris SET name = ?, email = ?, phone = ?, country = ?, date_from = ?, date_to = ?, adults = ?, children = ?, package = ?, arriving = ?, notes = ?, updated_at = ? WHERE id = ?')
      .bind(name, clean(b.email, 120), clean(b.phone, 40), clean(b.country, 60), b.from || '', b.to || '', parseInt(b.adults, 10) || 0, clean(b.children, 80), clean(b.package, 200), clean(b.arriving, 200), clean(b.notes, 2000), now, s.id).run();
    return json({ ok: true });
  }

  // ---- request / lost (confirmed only happens through a booking) ----
  if (b.action === 'status') {
    if (!['request', 'quote', 'talking', 'waiting', 'lost'].includes(b.status)) return json({ error: 'Unknown status.' }, 400);
    if (s.status === 'confirmed') return json({ error: 'This safari is confirmed. Take it off the booking first ("Not confirmed after all").' }, 400);
    await d.prepare('UPDATE safaris SET status = ?, updated_at = ? WHERE id = ?').bind(b.status, now, s.id).run();
    return json({ ok: true });
  }

  // ---- tie the safari to a booking that is already in the calendar (by camp booking number) ----
  if (b.action === 'link') {
    if (!staff) return json({ error: 'Choose your name.' }, 400);
    const number = clean(b.number, 12).replace(/^#/, '');
    if (!/^\d{2,6}$/.test(number)) return json({ error: 'Write the booking number, for example 739.' }, 400);
    const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
    const list = (await bookingsBetween(env, addDays(today, -60), addDays(today, 550))).filter((x) => String(x.custom2) === number && ['confirmed', 'new', 'request'].includes(x.status) && Number(x.propertyId || PROPERTY_ID) === PROPERTY_ID);
    if (!list.length) return json({ error: `No booking with number ${number} in the calendar (from 60 days ago onwards).` }, 404);
    const other = await d.prepare("SELECT id, name FROM safaris WHERE booking_number = ? AND id != ? AND deleted_at IS NULL").bind(number, s.id).first();
    if (other) return json({ error: `Booking ${number} is already tied to another safari (${other.name}).` }, 409);
    const total = list.reduce((n, x) => n + (Number(x.price) || 0), 0);
    const from = list.reduce((a, x) => (x.arrival < a ? x.arrival : a), list[0].arrival), to = list.reduce((a, x) => (x.departure > a ? x.departure : a), list[0].departure);
    await d.prepare("UPDATE safaris SET status = 'confirmed', booking_number = ?, booking_ids = ?, revenue = COALESCE(revenue, ?), date_from = ?, date_to = ?, staff = ?, updated_at = ? WHERE id = ?")
      .bind(number, JSON.stringify(list.map((x) => Number(x.id))), total, from, to, staff, now, s.id).run();
    return json({ ok: true, rooms: list.length, total });
  }

  // ---- not confirmed after all: back to a request (the calendar booking is NOT touched) ----
  if (b.action === 'unlink') {
    await d.prepare("UPDATE safaris SET status = 'waiting', booking_number = '', booking_ids = '[]', updated_at = ? WHERE id = ?").bind(now, s.id).run();
    return json({ ok: true });
  }

  // ---- money boxes: safari revenue, room part (optional), safari expenses, summary of the expenses ----
  if (b.action === 'money') {
    if (!staff) return json({ error: 'Choose your name.' }, 400);
    if (s.status !== 'confirmed') return json({ error: 'Confirm the safari first.' }, 400);
    const revenue = money(b.revenue), roomPart = money(b.roomPart), expenses = money(b.expenses);
    if (revenue != null && roomPart != null && roomPart > revenue) return json({ error: 'The room part cannot be more than the safari revenue.' }, 400);
    // Keep the calendar booking's price equal to the safari revenue, shared over its rooms like before.
    const bids = ids(s.booking_ids);
    let synced = false;
    if (revenue != null && bids.length && revenue !== s.revenue) {
      const rooms = [];
      for (const id of bids.slice(0, 10)) {
        const r = await b24(env, '/bookings', { query: { id, propertyId: PROPERTY_ID } });
        const x = r.ok ? (r.data?.data || []).find((y) => Number(y.id) === id) : null;
        if (x && x.status !== 'cancelled') rooms.push(x);
      }
      if (rooms.length) {
        const old = rooms.reduce((n, x) => n + (Number(x.price) || 0), 0);
        if (Math.abs(old - revenue) > 0.009) {
          const body = rooms.map((x) => ({ id: Number(x.id), price: Math.round((old > 0 ? revenue * ((Number(x.price) || 0) / old) : revenue / rooms.length) * 100) / 100,
            notes: [x.notes, `Price set from the Safari tab: total $${revenue} (${staff}, ${now.slice(0, 10)})`].filter(Boolean).join(' | ').slice(-900) }));
          const r = await b24(env, '/bookings', { method: 'POST', body });
          if (!r.ok || (r.data || []).some((x) => x.success === false)) return json({ error: 'Beds24 did not save the new price. Nothing was changed. Try again.' }, 502);
          synced = true;
        }
      }
    }
    await d.prepare('UPDATE safaris SET revenue = ?, room_part = ?, expenses = ?, expenses_note = ?, staff = ?, updated_at = ? WHERE id = ?')
      .bind(revenue, roomPart, expenses, String(b.expensesNote ?? '').replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, 4000), staff, now, s.id).run();
    return json({ ok: true, synced });
  }

  // ---- remove a junk or test request from the list ----
  if (b.action === 'delete') {
    if (!staff) return json({ error: 'Choose your name.' }, 400);
    if (s.status === 'confirmed') return json({ error: 'A confirmed safari cannot be removed. Use "Not confirmed after all" first.' }, 400);
    await d.prepare('UPDATE safaris SET deleted_at = ?, staff = ? WHERE id = ?').bind(now, staff, s.id).run();
    return json({ ok: true });
  }

  return json({ error: 'Unknown action.' }, 400);
}
