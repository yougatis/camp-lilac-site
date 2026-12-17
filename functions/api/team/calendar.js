// Team booking page: the calendar. GET ?from=YYYY-MM-DD&to=YYYY-MM-DD (to is the day after the last night shown).
import { json, guard, bookingsBetween, ensureNumbers, ensureUnits, isDate, nightsBetween, slim, connected } from '../../../lib/team.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  if (!(await connected(env))) return json({ error: 'Beds24 is not connected yet.', connect: true }, 409);
  const u = new URL(request.url);
  const from = u.searchParams.get('from'), to = u.searchParams.get('to');
  if (!isDate(from) || !isDate(to) || nightsBetween(from, to) < 1 || nightsBetween(from, to) > 500) return json({ error: 'Check the dates.' }, 400);
  try {
    const list = await bookingsBetween(env, from, to);
    await ensureNumbers(env, list).catch(() => {});
    await ensureUnits(env, list).catch(() => {});
    // A booking leaving on `from` or arriving on `to` does not use a night in the window.
    const bookings = list.map(slim).filter((b) => b.departure > from && b.arrival < to);
    return json({ from, to, bookings, at: new Date().toISOString() });
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
}
