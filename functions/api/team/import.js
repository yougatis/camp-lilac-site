// Team booking page: one-off copy of details from the old Google Sheet onto bookings that are already in Beds24
// (Gatis, 17 Dec 2026): the sheet's booking number, paid tick, meal plan and deposit.
// POST { items: [{ id, number, paid, meal, deposit }], dryRun } — only fills what is empty in Beds24, so it can be run again safely.
import { json, guard, b24, bookingsBetween, addDays, clean, isDate, nightsBetween, PAY, ROOMS } from '../../../lib/team.js';

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const b = await request.json().catch(() => ({}));
  const items = Array.isArray(b.items) ? b.items.slice(0, 300) : [];
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);

  // Past stays that are only in the old sheet: added to Beds24 as history. Only stays that have already ended,
  // so nothing on the booking sites can change.
  if (Array.isArray(b.create)) {
    const body = [];
    for (const x of b.create.slice(0, 200)) {
      const room = ROOMS.find((r) => r.id === Number(x.roomId));
      const unit = Number(x.unitId);
      if (!room || !(unit >= 1 && unit <= room.units.length) || !isDate(x.arrival) || !isDate(x.departure) || nightsBetween(x.arrival, x.departure) < 1 || x.departure > today) return json({ error: 'Only stays that have ended can be added here.', bad: x }, 400);
      const name = clean(x.name, 80) || 'Guest';
      body.push({
        roomId: room.id, unitId: unit, status: 'confirmed', arrival: x.arrival, departure: x.departure, lastName: name,
        numAdult: Math.max(1, Math.min(room.max, Number(x.numAdult) || 1)), price: Math.max(0, Math.round(Number(x.price) * 100) / 100) || 0,
        deposit: Math.max(0, Math.round(Number(x.deposit) * 100) / 100) || 0, custom1: clean(x.meal, 60), custom2: /^\d{1,6}$/.test(String(x.number || '')) ? String(x.number) : '',
        custom3: PAY[x.pay in PAY ? x.pay : 'none'], refererEditable: 'Sheet', notes: 'Past stay copied from the old Google Sheet, 17 Dec 2026',
      });
    }
    if (b.dryRun) return json({ ok: true, dryRun: true, wouldCreate: body.length, sample: body.slice(0, 3) });
    let created = 0; const failed = [];
    for (let i = 0; i < body.length; i += 30) {
      const r = await b24(env, '/bookings', { method: 'POST', body: body.slice(i, i + 30) });
      const res = Array.isArray(r.data) ? r.data : [];
      body.slice(i, i + 30).forEach((x, k) => { if (r.ok && res[k] && res[k].success !== false && res[k].new) created++; else failed.push([x.custom2, x.arrival, JSON.stringify(res[k] && res[k].errors || r.status).slice(0, 120)]); });
    }
    return json({ ok: true, created, failed });
  }

  if (!items.length) return json({ error: 'Nothing to copy.' }, 400);
  const list = await bookingsBetween(env, addDays(today, -60), addDays(today, 600));
  const byId = new Map(list.map((x) => [Number(x.id), x]));
  const body = [];
  const skipped = [];
  let maxNumber = 0;
  for (const it of items) {
    const bk = byId.get(Number(it.id));
    if (!bk) { skipped.push([it.id, 'not found']); continue; }
    const set = { id: bk.id };
    const number = /^\d{1,6}$/.test(String(it.number || '')) ? String(it.number) : '';
    if (number && !bk.custom2) { set.custom2 = number; maxNumber = Math.max(maxNumber, Number(number)); }
    if (it.paid && bk.custom3 !== 'Paid') set.custom3 = 'Paid';
    else if (it.pay === 'part' && !bk.custom3) set.custom3 = PAY.part;
    // The tent number from the sheet (the room type must be the same; only the unit inside it changes).
    const room = ROOMS.find((r) => r.id === Number(bk.roomId));
    const unit = Number(it.unitId);
    if (room && unit >= 1 && unit <= room.units.length && Number(it.roomId) === room.id && Number(bk.unitId) !== unit) set.unitId = unit;
    const meal = clean(it.meal, 60);
    if (meal && !bk.custom1) set.custom1 = meal;
    const deposit = Math.round(Number(it.deposit) * 100) / 100;
    if (deposit > 0 && !Number(bk.deposit)) set.deposit = deposit;
    if (Object.keys(set).length > 1) body.push(set); else skipped.push([it.id, 'nothing to change']);
  }
  if (b.dryRun) return json({ ok: true, dryRun: true, wouldChange: body.length, skipped: skipped.length, sample: body.slice(0, 5) });
  let changed = 0;
  const failed = [];
  for (let i = 0; i < body.length; i += 40) {
    const r = await b24(env, '/bookings', { method: 'POST', body: body.slice(i, i + 40) });
    const res = Array.isArray(r.data) ? r.data : [];
    body.slice(i, i + 40).forEach((x, k) => { if (r.ok && res[k] && res[k].success !== false) changed++; else failed.push(x.id); });
  }
  // The automatic numbers carry on after the highest number copied from the sheet.
  if (maxNumber) {
    const cur = Number((await env.TEAM_KV.get('number')) || 0);
    if (maxNumber > cur) await env.TEAM_KV.put('number', String(maxNumber));
  }
  return json({ ok: true, changed, failed, skipped: skipped.length });
}
