// TEMPORARY (test copy only): Beds24's own calendar (prices and free rooms) for one room, to compare with Booking.com. Remove after use.
import { json, guard, b24 } from '../../../lib/team.js';
export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const u = new URL(request.url);
  const r = await b24(env, '/inventory/rooms/calendar', { query: { roomId: u.searchParams.get('room'), startDate: u.searchParams.get('from'), endDate: u.searchParams.get('to'), includePrices: true, includeNumAvail: true, includeLinkedPrices: true, includeMinStay: true } });
  return json({ status: r.status, data: r.data });
}
