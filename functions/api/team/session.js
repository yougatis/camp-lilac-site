// Team booking page: log in, log out, and "where do I stand" for the page.
import { json, configured, loggedIn, same, sameOrigin, sessionCookie, clearCookie, tooManyTries, countFail, connected, ROOMS, STAFF, MEALS, SOURCES } from '../../../lib/team.js';
import { EXPENSE_CATEGORIES, PAID_WITH, CURRENCIES } from '../../../lib/store.js';

// GET: tells the page whether the visitor is logged in and whether Beds24 is connected. Gives nothing else away.
export async function onRequestGet({ request, env }) {
  // Says which of the two settings is missing, never the password itself.
  if (!configured(env)) return json({ configured: false, loggedIn: false, missing: !env.TEAM_KV ? 'storage' : !env.TEAM_PASSWORD ? 'password' : 'password-too-short' });
  const ok = await loggedIn(request, env);
  if (!ok) return json({ configured: true, loggedIn: false });
  return json({ configured: true, loggedIn: true, connected: await connected(env), rooms: ROOMS, staff: STAFF, meals: MEALS, sources: SOURCES, files: !!env.RECEIPTS, db: !!env.TEAM_DB, expense: { categories: EXPENSE_CATEGORIES, paidWith: PAID_WITH, currencies: CURRENCIES } });
}

// POST { password } logs in; POST { logout: true } logs out.
export async function onRequestPost({ request, env }) {
  if (!configured(env)) return json({ error: 'The team page is not set up yet.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  const b = await request.json().catch(() => ({}));
  if (b.logout) return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
  const t = await tooManyTries(request, env);
  if (t.blocked) return json({ error: 'Too many wrong tries. Please wait 15 minutes.' }, 429);
  if (!(await same(String(b.password || ''), env.TEAM_PASSWORD))) {
    await countFail(env, t.ip, t.n);
    return json({ error: 'Wrong password.' }, 401);
  }
  return json({ ok: true }, 200, { 'Set-Cookie': await sessionCookie(env) });
}
