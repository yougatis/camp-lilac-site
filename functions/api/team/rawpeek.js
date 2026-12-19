// TEMPORARY (test copy only): shows the payment-related fields Beds24 holds for platform bookings, to learn how each platform marks "paid online" vs "pay at the camp". Remove after use.
import { json, guard, b24, PROPERTY_ID } from '../../../lib/team.js';
export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const q = { propertyId: PROPERTY_ID, departureFrom: '2026-12-10', arrivalTo: '2027-12-31', includeInfoItems: true, includeInvoiceItems: true };
  const r = await b24(env, '/bookings', { query: q });
  const list = (r.data?.data || []).filter((b) => b.status !== 'cancelled' && /booking|expedia|airbnb/i.test(String(b.referer || '') + String(b.channel || '') + String(b.apiSource || '')));
  return json(list.slice(0, 40).map((b) => ({ id: b.id, ch: b.channel, src: b.apiSource, ref: b.referer, refE: b.refererEditable, price: b.price, dep: b.deposit, com: b.commission, apiMsg: String(b.apiMessage || '').slice(0, 600), comments: String(b.comments || '').slice(0, 200), info: (b.infoItems || []).map((i) => i.code + ':' + String(i.text).slice(0, 120)), inv: (b.invoiceItems || []).map((i) => i.type + ':' + i.description + ':' + i.amount) })));
}
