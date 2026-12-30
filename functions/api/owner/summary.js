// Owner money page: revenue (paid / not paid), platform fees, expenses and profit per month, from December 2026.
// Rules taken from the old Google Sheet "Revenue Overview": a booking counts once, in its check-in month;
// cancelled bookings are left out; partially paid counts the deposit as paid. TZS expenses are turned into USD.
// Extra here: platform fees (commission Beds24 knows), occupancy, revenue per source, who still has to pay.
import { json, bookingsBetween, slim, ROOMS, addDays } from '../../../lib/team.js';
import { db, parseFiles } from '../../../lib/store.js';
import { ownerGuard, tzsRate } from '../../../lib/owner.js';

const START = '2026-12';
const UNITS = ROOMS.reduce((n, r) => n + r.units.length, 0);
const monthKey = (d) => String(d).slice(0, 7);
const nextMonth = (m) => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`; };
const daysIn = (m) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo, 0)).getUTCDate(); };
const r2 = (n) => Math.round(n * 100) / 100;

export async function onRequestGet({ request, env }) {
  const no = await ownerGuard(request, env);
  if (no) return no;
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  const last = monthKey(addDays(today, 365));
  const raw = await bookingsBetween(env, START + '-01', last + '-28');
  const rooms = raw.filter((b) => ['confirmed', 'new', 'request'].includes(b.status)).map((b) => ({ ...slim(b), held: b.status === 'request' }));
  const fx = await tzsRate(env);

  // months from December 2026 to the last month that has a check-in (at least to this month)
  let end = monthKey(today);
  for (const r of rooms) if (monthKey(r.arrival) > end) end = monthKey(r.arrival);
  if (end > last) end = last;
  const months = [];
  for (let m = START; m <= end; m = nextMonth(m)) months.push(m);
  const M = Object.fromEntries(months.map((m) => [m, { month: m, bookings: 0, paidBookings: 0, partBookings: 0, unpaidBookings: 0, held: 0, revenue: 0, paid: 0, fees: 0, nights: 0, capacity: UNITS * daysIn(m), bySource: {}, list: [], expenses: { usd: 0, tzs: 0, usdOnly: 0, byCategory: {}, list: [] } }]));

  // nights sold inside each month (for occupancy), counted per room and night
  for (const r of rooms) {
    if (r.held) continue;
    for (let d = r.arrival; d < r.departure; d = addDays(d, 1)) { const k = monthKey(d); if (M[k]) M[k].nights++; }
  }

  // bookings: rooms of one group booking count as one booking, in the check-in month
  const groups = new Map();
  for (const r of rooms) {
    // The booking number is shared by all rooms of one booking (also for bookings copied from the old sheet, which have no Beds24 group).
    const k = r.number ? 'n' + r.number : 'g' + String(r.masterId || r.id);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  for (const g of groups.values()) {
    const first = g.reduce((a, b) => (a.arrival <= b.arrival ? a : b));
    const mo = M[monthKey(first.arrival)];
    if (!mo) continue;
    if (g.every((r) => r.held)) { mo.held++; continue; }
    const live = g.filter((r) => !r.held);
    const total = live.reduce((n, r) => n + r.price, 0);
    // Part payments are saved on the room that was opened, but they pay for the whole booking:
    // add up all deposits of the part-paid rooms and cap at their total, not room by room (fix 26 Dec 2026, #613: $414 showed as $290).
    const fullPaid = live.filter((r) => r.pay === 'paid').reduce((n, r) => n + r.price, 0);
    const partRooms = live.filter((r) => r.pay !== 'paid');
    const deposits = partRooms.reduce((n, r) => n + (Number(r.deposit) || 0), 0);
    const paid = fullPaid + Math.min(deposits, partRooms.reduce((n, r) => n + r.price, 0));
    // Fees: the commission Beds24 has; where it has none, Booking.com's 15% (as on every booking in the extranet) and Airbnb's 15.5% host fee.
    const fees = live.reduce((n, r) => n + (r.commission > 0 ? r.commission : r.source === 'Booking.com' ? (r.price - (r.cityTax || 0)) * 0.15 : r.source === 'Airbnb' ? r.price * 0.155 : 0), 0);
    const state = live.every((r) => r.pay === 'paid') ? 'paid' : live.some((r) => r.pay === 'part' || r.pay === 'paid') ? 'part' : 'none';
    mo.bookings++;
    mo[state === 'paid' ? 'paidBookings' : state === 'part' ? 'partBookings' : 'unpaidBookings']++;
    mo.revenue += total; mo.paid += paid; mo.fees += fees;
    const src = first.source === 'Sheet' ? 'Direct / safari co. (old sheet)' : first.source;
    mo.bySource[src] = (mo.bySource[src] || 0) + total;
    mo.list.push({
      id: first.id, number: first.number, name: first.name, source: first.source === 'Sheet' ? 'Old sheet' : first.source, payWay: first.payWay, ref: first.ref,
      arrival: first.arrival, departure: g.reduce((a, r) => (r.departure > a ? r.departure : a), first.departure),
      rooms: live.length, total: r2(total), paid: r2(paid), toCollect: r2(Math.max(0, total - paid)), fees: r2(fees), state,
    });
  }

  // expenses from the Expenses tab
  const d = await db(env);
  if (d) {
    const { results } = await d.prepare("SELECT date, category, what, amount, currency, paid_with, files, staff FROM expenses WHERE deleted_at IS NULL AND date >= ? ORDER BY date DESC, id DESC").bind(START + '-01').all();
    for (const e of results || []) {
      const mo = M[monthKey(e.date)];
      if (!mo) continue;
      const usd = e.currency === 'USD' ? e.amount : e.amount / fx.rate;
      mo.expenses.usd += usd;
      if (e.currency === 'TZS') mo.expenses.tzs += e.amount; else mo.expenses.usdOnly += e.amount;
      mo.expenses.byCategory[e.category] = (mo.expenses.byCategory[e.category] || 0) + usd;
      mo.expenses.list.push({ date: e.date, category: e.category, what: e.what, amount: e.amount, currency: e.currency, usd: r2(usd), paidWith: e.paid_with, staff: e.staff, files: parseFiles(e.files).length });
    }
  }

  // Safaris (Gatis, 30 Dec 2026): confirmed safaris from the Safari tab, in the month they start.
  // Their revenue is already inside "revenue" through the calendar booking (the Safari tab keeps the two equal), so only
  // the safari expenses are new here: they come off the profit. Safari costs are no longer typed into the Expenses tab.
  if (d) {
    const { results } = await d.prepare("SELECT id, name, package, date_from, date_to, booking_number, revenue, room_part, expenses, expenses_note FROM safaris WHERE deleted_at IS NULL AND status = 'confirmed' ORDER BY date_from").all();
    for (const s of results || []) {
      const mo = M[monthKey(s.date_from)];
      if (!mo) continue;
      (mo.safaris ||= []).push({ id: s.id, name: s.name, package: s.package, from: s.date_from, to: s.date_to, number: s.booking_number,
        revenue: s.revenue, roomPart: s.room_part, expenses: s.expenses, note: s.expenses_note, profit: s.revenue != null ? r2(s.revenue - (s.expenses || 0)) : null });
    }
  }

  const out = months.map((m) => {
    const x = M[m];
    const exp = r2(x.expenses.usd);
    const saf = x.safaris || [];
    const safRev = r2(saf.reduce((n, y) => n + (y.revenue || 0), 0)), safExp = r2(saf.reduce((n, y) => n + (y.expenses || 0), 0));
    return {
      month: m, bookings: x.bookings, paidBookings: x.paidBookings, partBookings: x.partBookings, unpaidBookings: x.unpaidBookings, held: x.held,
      revenue: r2(x.revenue), paid: r2(x.paid), unpaid: r2(x.revenue - x.paid), fees: r2(x.fees), expenses: exp, profit: r2(x.revenue - x.fees - exp - safExp),
      safari: { count: saf.length, revenue: safRev, expenses: safExp, profit: r2(safRev - safExp), list: saf },
      occupancy: x.capacity ? Math.round((x.nights / x.capacity) * 1000) / 10 : 0, nights: x.nights, capacity: x.capacity,
      bySource: Object.fromEntries(Object.entries(x.bySource).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1])),
      list: x.list.sort((a, b) => a.arrival.localeCompare(b.arrival)),
      expenseDetail: { tzs: x.expenses.tzs, usd: r2(x.expenses.usdOnly), byCategory: Object.fromEntries(Object.entries(x.expenses.byCategory).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1])), list: x.expenses.list },
    };
  });
  // Who owes us (Gatis, 21 Dec 2026): unpaid money per company / guest, for bookings that do not pay a booking site.
  // "Kihindo" and "Ian" (Ian Adventures) bookings are one company: Kihindo. Jackson Kihindo is separate.
  const KIHINDO = 'Kihindo (incl. Ian Adventures)';
  const who = (b) => (/kihindo|\bian\s+(adventures?|tours?)\b/i.test(b.name) && !/jackson/i.test(b.name) ? KIHINDO : String(b.name || 'Unknown').trim().replace(/\s+/g, ' '));
  const bal = new Map();
  for (const m of out) for (const b of m.list) {
    if (b.payWay === 'platform') continue;
    const k = who(b);
    const key = k === KIHINDO ? k : k.toLowerCase();
    if (!bal.has(key)) bal.set(key, { name: k, total: 0, paid: 0, owed: 0, owedStayed: 0, owedAhead: 0, bookings: [] });
    const x = bal.get(key);
    x.total += b.total; x.paid += b.paid; x.owed += b.toCollect;
    if (b.departure <= today) x.owedStayed += b.toCollect; else x.owedAhead += b.toCollect;
    x.bookings.push({ number: b.number, name: b.name, arrival: b.arrival, departure: b.departure, rooms: b.rooms, total: b.total, paid: b.paid, toCollect: b.toCollect, state: b.state, source: b.source });
  }
  const balances = [...bal.values()].map((x) => ({ ...x, total: r2(x.total), paid: r2(x.paid), owed: r2(x.owed), owedStayed: r2(x.owedStayed), owedAhead: r2(x.owedAhead), bookings: x.bookings.sort((a, b) => a.arrival.localeCompare(b.arrival)) }))
    .filter((x) => x.name === KIHINDO || x.owed > 0.009)
    .sort((a, b) => (a.name === KIHINDO ? -1 : b.name === KIHINDO ? 1 : b.owed - a.owed));
  return json({ today, fx, months: out, balances, kihindo: KIHINDO });
}
