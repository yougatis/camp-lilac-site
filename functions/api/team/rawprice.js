// TEMPORARY (test copy only): read and set Beds24 daily price 1 for a room over a date range. Remove after use.
import { json, guard, b24 } from '../../../lib/team.js';
export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const u = new URL(request.url);
  const r = await b24(env, '/inventory/rooms/calendar', { query: { roomId: u.searchParams.get('room'), startDate: u.searchParams.get('from'), endDate: u.searchParams.get('to'), includePrices: true } });
  return json({ status: r.status, data: r.data });
}
export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const b = await request.json().catch(() => ({}));
  const room = Number(b.room), price = Number(b.price);
  if (![772479, 772480].includes(room) || !(price > 50 && price < 500) || !/^\d{4}-\d{2}-\d{2}$/.test(b.from) || !/^\d{4}-\d{2}-\d{2}$/.test(b.to)) return json({ error: 'bad input' }, 400);
  const r = await b24(env, '/inventory/rooms/calendar', { method: 'POST', body: [{ roomId: room, calendar: [{ from: b.from, to: b.to, price1: price }] }] });
  return json({ status: r.status, data: r.data });
}
