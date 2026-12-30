// Team booking page: add, change and cancel a booking. Every change goes straight into Beds24.
// POST { action: 'create' | 'update' | 'cancel', ... }
import { db, checkFiles } from '../../../lib/store.js';
import { json, guard, b24, nextNumber, PAY, PROPERTY_ID, ROOMS, STAFF, MEALS, SOURCES, isDate, nightsBetween, clean, slim, PAY_WAYS, bookingsBetween, pickUnit } from '../../../lib/team.js';

const STATUS = { confirmed: 'confirmed', hold: 'request', closed: 'black' };
const roomOf = (id) => ROOMS.find((r) => r.id === Number(id));
const money = (v) => Math.max(0, Math.round(Number(v) * 100) / 100) || 0;

function common(b) {
  const staff = STAFF.includes(b.staff) ? b.staff : '';
  if (!staff) return { error: 'Choose your name.' };
  const status = STATUS[b.status];
  if (!status) return { error: 'Choose confirmed, hold or closed.' };
  if (!isDate(b.arrival) || !isDate(b.departure)) return { error: 'Check the dates.' };
  const nights = nightsBetween(b.arrival, b.departure);
  if (nights < 1 || nights > 60) return { error: 'The stay must be 1 to 60 nights.' };
  const closed = status === 'black';
  const name = clean(b.name, 80);
  if (!closed && !name) return { error: 'Write the guest or company name.' };
  const [first, ...rest] = name.split(/\s+/);
  const stamp = `${staff}, ${new Date().toISOString().slice(0, 10)}`;
  const note = clean(b.note, 400);
  return {
    staff, status, closed, nights,
    fields: {
      status, arrival: b.arrival, departure: b.departure,
      firstName: closed ? '' : rest.length ? first : '', lastName: closed ? 'Closed' : rest.length ? rest.join(' ') : first,
      company: b.isCompany ? name : '', phone: clean(b.phone, 30),
      custom1: closed ? '' : MEALS.includes(b.meal) ? b.meal : MEALS[0],
      refererEditable: closed ? 'Closed by team' : SOURCES.includes(b.source) ? b.source : 'Direct',
      notes: [note, `Team page: ${stamp}`].filter(Boolean).join(' | '),
    },
  };
}

// All rooms of one booking: the Beds24 group, plus rooms with the same camp booking number (old-sheet bookings have no group).
async function groupIds(env, bk) {
  const master = Number(bk.masterId || bk.id);
  const near = await bookingsBetween(env, bk.arrival, bk.departure);
  return [...new Set([Number(bk.id), ...near.filter((x) => x.status !== 'cancelled' && (Number(x.id) === master || Number(x.masterId) === master || (bk.custom2 && x.custom2 === bk.custom2))).map((x) => Number(x.id))])];
}
async function fetchOwn(env, id) {
  const r = await b24(env, '/bookings', { query: { id: Number(id), propertyId: PROPERTY_ID } });
  const bk = r.ok ? (r.data?.data || []).find((x) => Number(x.id) === Number(id)) : null;
  if (!bk || Number(bk.propertyId) !== PROPERTY_ID) return null;
  return bk;
}

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const b = await request.json().catch(() => ({}));

  // ---- cancel ----
  if (b.action === 'cancel') {
    if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    if (slim(bk).fromPlatform) return json({ error: 'This booking came from a booking site. Cancel it there.' }, 400);
    const notes = [bk.notes, `Cancelled on team page: ${b.staff}, ${new Date().toISOString().slice(0, 10)}${b.reason ? ' – ' + clean(b.reason, 120) : ''}`].filter(Boolean).join(' | ');
    const r = await b24(env, '/bookings', { method: 'POST', body: [{ id: bk.id, status: 'cancelled', notes }] });
    const one = (r.data || [])[0] || {};
    if (!r.ok || one.success === false) return json({ error: 'Beds24 did not cancel it.', detail: one.errors || r.status }, 502);
    return json({ ok: true, id: bk.id });
  }

  // ---- paid / not paid: allowed on every booking, also ones from the booking sites (it is only the camp's own tick) ----
  if (b.action === 'paid') {
    if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    const pay = b.pay in PAY ? b.pay : b.paid ? 'paid' : 'none';
    const paid = pay === 'paid';
    // Proof rules (Gatis, 18 Dec 2026): paid in full needs a receipt OR a written payment confirmation;
    // partially paid needs a note saying what was paid. Not paid needs nothing.
    const note = clean(b.note, 600);
    const files = pay === 'paid' ? await checkFiles(env, b.files) : [];
    if (pay === 'paid' && !files.length && note.length < 4) return json({ error: 'Add a receipt or write the payment confirmation (for example the M-Pesa message or bank reference).' }, 400);
    // Part payment (Gatis, 21 Dec 2026): the dollar amount is required and is taken off what is still to pay.
    // set: true = correct the partial payment (Gatis, 28 Dec 2026): the amount becomes the TOTAL paid so far for the whole booking.
    const setPart = pay === 'part' && b.set === true;
    const amount = pay === 'part' ? money(b.amount) : 0;
    const paidIn = { USD: 'in US dollars', TZS: 'in Tanzanian shillings', MIX: 'partly in dollars, partly in shillings' }[b.paidIn] || '';
    if (pay === 'part' && !(amount > 0)) return json({ error: setPart ? 'Write the dollars paid so far. If nothing was paid, use "Mark as NOT paid".' : 'Write how many dollars were paid.' }, 400);
    if (pay === 'part' && !paidIn) return json({ error: 'Choose how it was paid: dollars or shillings.' }, 400);
    const d = pay === 'none' ? null : await db(env);
    if (pay !== 'none' && !d) return json({ error: 'Receipt storage is not switched on yet.' }, 503);
    const what = setPart ? `corrected: $${amount} paid in total so far ${paidIn}${note ? '; ' + note.slice(0, 120) : ''}` : pay === 'part' ? `$${amount} paid ${paidIn}${note ? '; ' + note.slice(0, 120) : ''}` : note.slice(0, 120);
    const stamp = `${pay === 'paid' ? 'Marked paid' : setPart ? 'Part payment changed' : pay === 'part' ? 'Part payment' : 'Marked not paid (payments cleared)'}: ${b.staff}, ${new Date().toISOString().slice(0, 10)}${what ? ' (' + what + ')' : ''}${files.length ? ' [receipt]' : ''}`;
    const notes = [bk.notes, stamp].filter(Boolean).join(' | ').slice(-900);
    // All rooms of a group booking are paid together.
    const master = Number(bk.masterId || bk.id);
    const targets = await groupIds(env, bk);
    // The part payment is added to the deposit of the room that was opened; "still to pay" = whole booking − all deposits.
    // Not paid clears every payment of the booking; a correction puts the new total on this room and 0 on the others.
    const depFor = (id) => {
      if (pay === 'none' || setPart) return { deposit: id === Number(bk.id) && setPart ? amount : 0 };
      return id === Number(bk.id) && amount ? { deposit: money((Number(bk.deposit) || 0) + amount) } : {};
    };
    const r = await b24(env, '/bookings', { method: 'POST', body: targets.map((id) => ({ id, custom3: PAY[pay], ...depFor(id), ...(id === Number(bk.id) ? { notes } : {}) })) });
    if (!r.ok || (r.data || []).some((x) => x.success === false)) return json({ error: 'Beds24 did not save it.' }, 502);
    if (d) await d.prepare('INSERT INTO payments (booking_id, pay, note, files, staff, created_at, amount) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(master, setPart ? 'partfix' : pay, pay === 'part' ? what : note, JSON.stringify(files), b.staff, new Date().toISOString(), setPart ? null : amount || null).run();
    return json({ ok: true, id: bk.id, paid, pay });
  }

  // ---- meal plan (Gatis, 23 Dec 2026): one dropdown, saves at once, for all rooms of the booking (Beds24 custom1) ----
  if (b.action === 'meal') {
    if (!MEALS.includes(b.meal)) return json({ error: 'Choose a meal plan.' }, 400);
    const who = STAFF.includes(b.staff) ? b.staff : 'Other';
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    const targets = await groupIds(env, bk);
    const notes = [bk.notes, `Meal plan: ${b.meal} (${who}, ${new Date().toISOString().slice(0, 10)})`].filter(Boolean).join(' | ').slice(-900);
    const r = await b24(env, '/bookings', { method: 'POST', body: targets.map((id) => ({ id, custom1: b.meal, ...(id === Number(bk.id) ? { notes } : {}) })) });
    if (!r.ok || (r.data || []).some((x) => x.success === false)) return json({ error: 'Beds24 did not save it.' }, 502);
    return json({ ok: true, rooms: targets.length });
  }

  // ---- how the guest pays: paid on the booking site / pays at the camp / pays us directly (Beds24 custom4, whole group) ----
  if (b.action === 'payway') {
    if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
    if (!PAY_WAYS.includes(b.way)) return json({ error: 'Choose how the guest pays.' }, 400);
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    const targets = await groupIds(env, bk);
    const words = { platform: 'paid on booking site', camp: 'pays at the camp', direct: 'pays us directly' };
    const notes = [bk.notes, `How guest pays: ${words[b.way]} (${b.staff}, ${new Date().toISOString().slice(0, 10)})`].filter(Boolean).join(' | ').slice(-900);
    const r = await b24(env, '/bookings', { method: 'POST', body: targets.map((id) => ({ id, custom4: b.way, ...(id === Number(bk.id) ? { notes } : {}) })) });
    if (!r.ok || (r.data || []).some((x) => x.success === false)) return json({ error: 'Beds24 did not save it.' }, 502);
    return json({ ok: true });
  }

  // ---- change dates of a booking made by the team (all rooms of the booking move together) (Gatis, 20 Dec 2026) ----
  // Each room keeps its tent if that tent is free on the new dates, otherwise it gets another free tent of the same type.
  // The total price is the one the team typed (shared out over the rooms like before); booking-site bookings are refused.
  if (b.action === 'dates') {
    if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
    const arrival = String(b.arrival || ''), departure = String(b.departure || '');
    if (!isDate(arrival) || !isDate(departure)) return json({ error: 'Choose both dates.' }, 400);
    const n = nightsBetween(arrival, departure);
    if (n < 1) return json({ error: 'The leaving day must be after the arrival day.' }, 400);
    if (n > 60) return json({ error: 'A stay can be 60 nights at most.' }, 400);
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    if (bk.status === 'cancelled') return json({ error: 'This booking is cancelled.' }, 400);
    if (slim(bk).fromPlatform) return json({ error: 'This booking came from a booking site. Change the dates there; the system follows by itself.' }, 400);
    // the whole booking: same Beds24 group, or the same camp booking number
    const near = await bookingsBetween(env, bk.arrival, bk.departure);
    const master = Number(bk.masterId || bk.id);
    const group = near.filter((x) => x.status !== 'cancelled' && Number(x.propertyId || PROPERTY_ID) === PROPERTY_ID &&
      (Number(x.id) === Number(bk.id) || Number(x.masterId) === master || Number(x.id) === master || (bk.custom2 && x.custom2 === bk.custom2)));
    if (!group.some((x) => Number(x.id) === Number(bk.id))) group.push(bk);
    const ids = new Set(group.map((x) => Number(x.id)));
    const others = (await bookingsBetween(env, arrival, departure)).filter((x) => !ids.has(Number(x.id)));
    const placed = [];
    const body = [];
    const oldTotal = group.reduce((t, x) => t + (Number(x.price) || 0), 0);
    const newTotal = b.total === '' || b.total == null ? null : money(b.total);
    for (const x of group) {
      const moved = { ...x, arrival, departure };
      const busy = [...others, ...placed];
      const keepFree = Number(x.unitId) > 0 && !busy.some((o) => Number(o.roomId) === Number(x.roomId) && Number(o.unitId) === Number(x.unitId) && !['cancelled', 'inquiry'].includes(o.status) && o.arrival < departure && o.departure > arrival);
      const unit = keepFree ? Number(x.unitId) : pickUnit(moved, busy);
      if (!unit) return json({ error: `No free ${(roomOf(x.roomId) || {}).name || 'room'} for ${arrival} to ${departure}. Nothing was changed.` }, 409);
      placed.push({ ...moved, unitId: unit, status: x.status });
      const share = newTotal == null ? Number(x.price) || 0 : oldTotal > 0 ? newTotal * ((Number(x.price) || 0) / oldTotal) : newTotal / group.length;
      body.push({ id: Number(x.id), arrival, departure, unitId: unit, price: money(share),
        notes: [x.notes, `Dates changed from ${x.arrival}–${x.departure} to ${arrival}–${departure}: ${b.staff}, ${new Date().toISOString().slice(0, 10)}`].filter(Boolean).join(' | ').slice(-900) });
    }
    const r = await b24(env, '/bookings', { method: 'POST', body });
    const res = Array.isArray(r.data) ? r.data : [];
    if (!r.ok || res.some((x) => x.success === false)) return json({ error: 'Beds24 did not save the new dates. Reload and try again.', detail: JSON.stringify(res.map((x) => x.errors || null)).slice(0, 300) }, 502);
    return json({ ok: true, rooms: body.length });
  }

  // ---- take one room off a team booking (Gatis, 28 Dec 2026: #644 arrived with 2 guests, needed 1 room) ----
  // The room is cancelled in Beds24 (so it is free again); the rest of the booking stays. Money already paid moves to a room that stays.
  if (b.action === 'removeroom') {
    if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    if (slim(bk).fromPlatform) return json({ error: 'This booking came from a booking site. Change the rooms there.' }, 400);
    const ids = await groupIds(env, bk);
    const target = Number(b.roomBookingId);
    if (!ids.includes(target)) return json({ error: 'That room is not part of this booking. Reload and try again.' }, 400);
    if (ids.length < 2) return json({ error: 'This booking has only one room. To remove it, cancel the booking.' }, 400);
    const tb = target === Number(bk.id) ? bk : await fetchOwn(env, target);
    if (!tb) return json({ error: 'Room not found.' }, 404);
    const keep = ids.find((x) => x !== target);
    const day = new Date().toISOString().slice(0, 10);
    const unit = ((roomOf(tb.roomId) || {}).units || [])[Number(tb.unitId) - 1] || (roomOf(tb.roomId) || {}).name || 'room';
    const body = [{ id: target, status: 'cancelled', deposit: 0, notes: [tb.notes, `Room removed from booking ${tb.custom2 ? 'No. ' + tb.custom2 : ''} on team page: ${b.staff}, ${day}`].filter(Boolean).join(' | ').slice(-900) }];
    const dep = Number(tb.deposit) || 0;
    if (dep > 0) {
      const kb = await fetchOwn(env, keep);
      body.push({ id: keep, deposit: money((Number(kb?.deposit) || 0) + dep), notes: [kb?.notes, `$${dep} paid moved here from removed room ${unit} (${b.staff}, ${day})`].filter(Boolean).join(' | ').slice(-900) });
    }
    const r = await b24(env, '/bookings', { method: 'POST', body });
    if (!r.ok || (r.data || []).some((x) => x.success === false)) return json({ error: 'Beds24 did not save it. Reload and try again.' }, 502);
    return json({ ok: true, removed: target, price: Number(tb.price) || 0, left: ids.length - 1 });
  }

  // ---- add one more room to a team booking: same guest, same dates, the first free tent of the chosen type ----
  if (b.action === 'addroom') {
    if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
    const room = roomOf(b.roomId);
    if (!room) return json({ error: 'Choose a room type.' }, 400);
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    if (bk.status === 'cancelled') return json({ error: 'This booking is cancelled.' }, 400);
    if (slim(bk).fromPlatform) return json({ error: 'This booking came from a booking site. Add rooms there.' }, 400);
    if (!bk.custom2) return json({ error: 'This booking has no booking number, so a room cannot be added to it. Make a new booking instead.' }, 400);
    const near = await bookingsBetween(env, bk.arrival, bk.departure);
    const unit = pickUnit({ roomId: room.id, arrival: bk.arrival, departure: bk.departure }, near);
    if (!unit) return json({ error: `No free ${room.name} for these dates.` }, 409);
    const day = new Date().toISOString().slice(0, 10);
    const adults = Math.max(1, Math.min(room.max, Number(b.numAdult) || 1));
    const nb = {
      roomId: room.id, unitId: unit, status: bk.status, arrival: bk.arrival, departure: bk.departure,
      firstName: bk.firstName || '', lastName: bk.lastName || '', company: bk.company || '', phone: bk.phone || '', email: bk.email || '',
      custom1: bk.custom1 || '', custom2: bk.custom2, custom3: bk.custom3 || '', custom4: bk.custom4 || '', refererEditable: bk.refererEditable || bk.referer || 'Direct',
      numAdult: adults, numChild: 0, price: money(b.price), deposit: 0,
      notes: `Room added to booking No. ${bk.custom2} on team page: ${b.staff}, ${day}`,
      actions: { checkAvailability: true },
    };
    const r = await b24(env, '/bookings', { method: 'POST', body: [nb] });
    const one = (Array.isArray(r.data) ? r.data : [])[0] || {};
    if (!r.ok || one.success === false || !one?.new?.id) return json({ error: 'Not saved. The room may no longer be free. Reload and try again.', detail: JSON.stringify(one.errors || one.warnings || r.status).slice(0, 300) }, 409);
    return json({ ok: true, id: one.new.id, unit: room.units[unit - 1] });
  }

  if (b.action !== 'create' && b.action !== 'update') return json({ error: 'Unknown action.' }, 400);
  const c = common(b);
  if (c.error) return json({ error: c.error }, 400);

  // ---- update: one existing team booking (dates, guest details, price, status); the room stays the same ----
  if (b.action === 'update') {
    const bk = await fetchOwn(env, b.id);
    if (!bk) return json({ error: 'Booking not found.' }, 404);
    if (slim(bk).fromPlatform) return json({ error: 'This booking came from a booking site. Change it there.' }, 400);
    const room = roomOf(bk.roomId);
    const guests = Math.max(1, Math.min(room.max, Number(b.numAdult) || 1));
    const body = [{ id: bk.id, ...c.fields, notes: [bk.notes, c.fields.notes].filter(Boolean).join(' | ').slice(-900), numAdult: guests, numChild: Math.max(0, Math.min(room.max, Number(b.numChild) || 0)), price: money(b.price), deposit: money(b.deposit) }];
    const r = await b24(env, '/bookings', { method: 'POST', body });
    const one = (r.data || [])[0] || {};
    if (!r.ok || one.success === false) return json({ error: 'Beds24 did not save the change.', detail: one.errors || r.status }, 502);
    return json({ ok: true, id: bk.id });
  }

  // ---- create: one Beds24 booking per room, grouped when there are several ----
  const reqId = clean(b.requestId, 60);
  if (!/^[A-Za-z0-9-]{16,60}$/.test(reqId)) return json({ error: 'Please reload the page and try again.' }, 400);
  const seen = await env.TEAM_KV.get('idem:' + reqId);
  if (seen) return json({ ...JSON.parse(seen), repeated: true });

  const rooms = Array.isArray(b.rooms) ? b.rooms.slice(0, 10) : [];
  if (!rooms.length) return json({ error: 'Choose a room.' }, 400);
  const number = c.closed ? '' : String(await nextNumber(env));
  const body = [];
  const used = new Set();
  for (const x of rooms) {
    const room = roomOf(x.roomId);
    const unit = Number(x.unitId);
    if (!room || !(unit >= 1 && unit <= room.units.length)) return json({ error: 'Choose a room from the list.' }, 400);
    if (used.has(room.id + ':' + unit)) return json({ error: 'The same room is chosen twice.' }, 400);
    used.add(room.id + ':' + unit);
    body.push({
      roomId: room.id, unitId: unit, ...c.fields, custom2: number, custom3: c.closed ? '' : PAY[b.pay in PAY ? b.pay : b.paid ? 'paid' : 'none'],
      numAdult: c.closed ? 0 : Math.max(1, Math.min(room.max, Number(x.numAdult) || 1)),
      numChild: c.closed ? 0 : Math.max(0, Math.min(room.max, Number(x.numChild) || 0)),
      price: c.closed ? 0 : money(x.price), deposit: 0,
      // Beds24 refuses to save when the room is already full, so two people cannot take the last room at once.
      actions: { checkAvailability: true, ...(rooms.length > 1 ? { makeGroup: true } : {}) },
    });
  }
  if (!c.closed) body[0].deposit = money(b.deposit);

  const r = await b24(env, '/bookings', { method: 'POST', body });
  const results = Array.isArray(r.data) ? r.data : [];
  const ids = results.map((x) => x?.new?.id).filter(Boolean);
  const failed = !r.ok || results.length !== body.length || results.some((x) => x.success === false || !x?.new?.id);
  if (failed) {
    // If some rooms saved and others did not, take the saved ones out again so nothing is half-booked.
    if (ids.length) await b24(env, '/bookings', { method: 'POST', body: ids.map((id) => ({ id, status: 'cancelled', notes: 'Team page: cancelled automatically, the other room of this booking could not be saved.' })) });
    const why = JSON.stringify(results.map((x) => x.errors || x.warnings || null)).slice(0, 400);
    return json({ error: 'Not saved. A room is no longer free, or Beds24 refused the booking. Reload the calendar and try again.', detail: why, status: r.status }, 409);
  }
  const out = { ok: true, ids, number };
  // Made from the Safari tab: the safari becomes "confirmed" and is tied to this booking; its revenue starts as the booking total.
  if (b.safariId && !c.closed) {
    try {
      const d = await db(env);
      const total = body.reduce((n, x) => n + (Number(x.price) || 0), 0);
      if (d) await d.prepare("UPDATE safaris SET status = 'confirmed', booking_number = ?, booking_ids = ?, revenue = ?, room_part = ?, date_from = ?, date_to = ?, staff = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL")
        .bind(number, JSON.stringify(ids), total, b.roomPart === undefined || b.roomPart === null || b.roomPart === '' ? null : money(b.roomPart), b.arrival, b.departure, c.staff, new Date().toISOString(), Number(b.safariId)).run();
    } catch {}
  }
  await env.TEAM_KV.put('idem:' + reqId, JSON.stringify(out), { expirationTtl: 86400 });
  return json(out);
}
