// Team booking page: "New bookings" — what was booked on which day, from every source. GET ?days=14 (1 to 60).
import { json, guard, bookingsMadeSince, addDays, slim, connected } from '../../../lib/team.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  if (!(await connected(env))) return json({ error: 'Beds24 is not connected yet.', connect: true }, 409);
  const days = Math.max(1, Math.min(60, Number(new URL(request.url).searchParams.get('days')) || 14));
  // Camp time is UTC+3; take one extra day so nothing made late in the evening is missed.
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  try {
    const list = await bookingsMadeSince(env, addDays(today, -days));
    const bookings = list.filter((b) => b.status !== 'black').map((b) => ({ ...slim(b), cancelled: b.status === 'cancelled' }))
      .sort((a, b) => String(b.booked).localeCompare(String(a.booked)));
    return json({ days, bookings, at: new Date().toISOString() });
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
}
