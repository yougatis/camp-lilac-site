// Team booking page: "New bookings" — what was booked on which day, from every source. GET ?days=14 (1 to 60).
import { json, guard, bookingsMadeSince, bookingsCancelledSince, ensureNumbers, ensureUnits, addDays, slim, connected } from '../../../lib/team.js';

// Everything already in Beds24 was loaded in bulk on 16 and 17 Dec 2026 (imports and the old sheet), so its
// "made on" time is the loading time, not the real one. The list starts after that.
const START = '2026-12-17T15:20:00';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  if (!(await connected(env))) return json({ error: 'Beds24 is not connected yet.', connect: true }, 409);
  const days = Math.max(1, Math.min(60, Number(new URL(request.url).searchParams.get('days')) || 14));
  // Camp time is UTC+3; take one extra day so nothing made late in the evening is missed.
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  try {
    const list = await bookingsMadeSince(env, addDays(today, -days));
    await ensureNumbers(env, list).catch(() => {});
    await ensureUnits(env, list).catch(() => {});
    // Left out: closed rooms, anything loaded before the start time, history copied from the old sheet ('Sheet'),
    // and rooms the team closed and reopened.
    const bookings = list
      .filter((b) => b.status !== 'black' && String(b.bookingTime || '') >= START && b.refererEditable !== 'Sheet' && b.refererEditable !== 'Closed by team')
      .map((b) => ({ ...slim(b), cancelled: b.status === 'cancelled' }))
      .sort((a, b) => String(b.booked).localeCompare(String(a.booked)));
    // Cancellations, on the day they happened — also of bookings made before the list starts (Gatis, 20 Dec 2026).
    // Left out: closed rooms, temporary copies, and the test bookings made while building the page.
    // Old-sheet bookings ARE shown: they are real bookings (Gatis, 21 Dec 2026: #635 was cancelled and did not show).
    const gone = await bookingsCancelledSince(env, addDays(today, -days));
    const cancellations = gone
      .map((b) => ({ ...slim(b), cancelled: true, cancelledAt: String(b.cancelTime || b.modifiedTime || '') }))
      .filter((b) => b.cancelledAt >= START && b.status !== 'black' && !/test/i.test(b.name) && !['Closed by team', 'TEMP-BK'].includes(b.source) && !/temporary|copied automatically/i.test(String(b.notes || '')))
      .sort((a, b) => b.cancelledAt.localeCompare(a.cancelledAt));
    return json({ days, bookings, cancellations, at: new Date().toISOString() });
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
}
