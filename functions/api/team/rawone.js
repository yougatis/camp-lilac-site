// TEMPORARY (test copy only): what Beds24 holds for one booking, to see which guest details Booking.com sends. Remove after use.
import { json, guard, b24, PROPERTY_ID } from '../../../lib/team.js';
export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const id = Number(new URL(request.url).searchParams.get('id'));
  const r = await b24(env, '/bookings', { query: { id, propertyId: PROPERTY_ID, includeInfoItems: true, includeInvoiceItems: true } });
  const b = (r.data?.data || [])[0] || {};
  const filled = Object.fromEntries(Object.entries(b).filter(([, v]) => v !== '' && v !== null && v !== 0 && !(Array.isArray(v) && !v.length)).map(([k, v]) => [k, typeof v === 'string' ? v.slice(0, 700) : v]));
  return json(filled);
}
