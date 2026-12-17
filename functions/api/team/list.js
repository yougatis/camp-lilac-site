// Team booking page: "All bookings" — one long list to look things up (by number, name or date).
// GET: every booking from 60 days ago to 18 months ahead, cancelled ones left out.
import { json, guard, bookingsBetween, ensureNumbers, ensureUnits, addDays, slim, connected } from '../../../lib/team.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  if (!(await connected(env))) return json({ error: 'Beds24 is not connected yet.', connect: true }, 409);
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  try {
    // From 60 days back, so last month's stays can still be looked up.
    const list = await bookingsBetween(env, addDays(today, -60), addDays(today, 550));
    await ensureNumbers(env, list).catch(() => {});
    await ensureUnits(env, list).catch(() => {});
    const bookings = list.filter((b) => b.status !== 'black').map(slim).sort((a, b) => a.arrival.localeCompare(b.arrival) || String(a.name).localeCompare(String(b.name)));
    return json({ bookings, at: new Date().toISOString() });
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
}
