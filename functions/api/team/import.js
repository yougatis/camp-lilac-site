// Team booking page: one-off copy of details from the old Google Sheet onto bookings that are already in Beds24
// (Gatis, 17 Dec 2026): the sheet's booking number, paid tick, meal plan and deposit.
// POST { items: [{ id, number, paid, meal, deposit }], dryRun } — only fills what is empty in Beds24, so it can be run again safely.
import { json, guard, b24, bookingsBetween, addDays, clean } from '../../../lib/team.js';

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const b = await request.json().catch(() => ({}));
  const items = Array.isArray(b.items) ? b.items.slice(0, 300) : [];
  if (!items.length) return json({ error: 'Nothing to copy.' }, 400);
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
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
