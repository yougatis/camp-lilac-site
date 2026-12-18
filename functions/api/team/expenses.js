// Team bookings page: the camp's expenses (same questions as the old Google Form "Camp Lilac – Expenses").
// GET ?month=YYYY-MM → that month's expenses, newest first, with totals per currency and per category.
// POST { action: 'add', date, category, what, amount, currency, paidWith, files, staff } → saves one expense.
// POST { action: 'delete', id, staff } → hides an expense entered by mistake (kept in the database, marked deleted).
import { json, guard, STAFF, isDate, clean } from '../../../lib/team.js';
import { db, checkFiles, parseFiles, EXPENSE_CATEGORIES, PAID_WITH, CURRENCIES } from '../../../lib/store.js';

const campToday = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const d = await db(env);
  if (!d) return json({ error: 'The expenses list is not switched on yet.' }, 503);
  let month = new URL(request.url).searchParams.get('month') || campToday().slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(month)) month = campToday().slice(0, 7);
  const { results } = await d.prepare("SELECT * FROM expenses WHERE deleted_at IS NULL AND substr(date, 1, 7) = ? ORDER BY date DESC, id DESC").bind(month).all();
  const list = (results || []).map((r) => ({ id: r.id, date: r.date, category: r.category, what: r.what, amount: r.amount, currency: r.currency, paidWith: r.paid_with, files: parseFiles(r.files), staff: r.staff, created: r.created_at }));
  const totals = {};
  const byCat = {};
  for (const e of list) {
    totals[e.currency] = (totals[e.currency] || 0) + e.amount;
    byCat[e.category] = byCat[e.category] || {};
    byCat[e.category][e.currency] = (byCat[e.category][e.currency] || 0) + e.amount;
  }
  return json({ month, expenses: list, totals, byCategory: byCat, categories: EXPENSE_CATEGORIES, paidWith: PAID_WITH, currencies: CURRENCIES });
}

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const d = await db(env);
  if (!d) return json({ error: 'The expenses list is not switched on yet.' }, 503);
  const b = await request.json().catch(() => ({}));
  if (!STAFF.includes(b.staff)) return json({ error: 'Choose your name.' }, 400);
  const now = new Date().toISOString();

  if (b.action === 'delete') {
    const id = Number(b.id);
    if (!Number.isInteger(id)) return json({ error: 'Which expense?' }, 400);
    const r = await d.prepare('UPDATE expenses SET deleted_at = ?, deleted_by = ? WHERE id = ? AND deleted_at IS NULL').bind(now, b.staff, id).run();
    if (!r.meta?.changes) return json({ error: 'Expense not found.' }, 404);
    return json({ ok: true });
  }

  if (b.action !== 'add') return json({ error: 'Unknown action.' }, 400);
  if (!isDate(b.date)) return json({ error: 'Choose the date of the expense.' }, 400);
  if (b.date > campToday()) return json({ error: 'The date cannot be in the future.' }, 400);
  if (!EXPENSE_CATEGORIES.includes(b.category)) return json({ error: 'Choose a category.' }, 400);
  const what = clean(b.what, 300);
  if (!what) return json({ error: 'Write what it was for.' }, 400);
  const amount = Math.round(Number(b.amount) * 100) / 100;
  if (!(amount > 0) || amount > 1e10) return json({ error: 'Write the amount (numbers only).' }, 400);
  if (!CURRENCIES.includes(b.currency)) return json({ error: 'Choose TZS or USD.' }, 400);
  const paidWith = PAID_WITH.includes(b.paidWith) ? b.paidWith : '';
  const files = await checkFiles(env, b.files);
  const r = await d.prepare('INSERT INTO expenses (date, category, what, amount, currency, paid_with, files, staff, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(b.date, b.category, what, amount, b.currency, paidWith, JSON.stringify(files), b.staff, now).run();
  return json({ ok: true, id: r.meta?.last_row_id });
}
