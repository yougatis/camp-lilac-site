// Owner-only money page (Gatis): its own password OWNER_PASSWORD and its own cookie, separate from the team login.
import { json, same, sameOrigin, hmac, tooManyTries, countFail } from './team.js';

const COOKIE = 'cl_owner';
const DAYS = 30;
export const ownerConfigured = (env) => String(env.OWNER_PASSWORD || '').length >= 12 && !!env.TEAM_KV;
export async function ownerCookie(env) {
  const exp = Date.now() + DAYS * 86400000;
  return `${COOKIE}=${exp}.${await hmac('owner:' + env.OWNER_PASSWORD, String(exp))}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export const ownerClear = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
export async function ownerIn(request, env) {
  if (!ownerConfigured(env)) return false;
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([A-Za-z0-9_-]+)`));
  if (!m || Number(m[1]) < Date.now()) return false;
  return same(m[2], await hmac('owner:' + env.OWNER_PASSWORD, m[1]));
}
export async function ownerGuard(request, env, { post = false } = {}) {
  if (!ownerConfigured(env)) return json({ error: 'The owner page is not switched on yet.', missing: 'password' }, 503);
  if (post && !sameOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  if (!(await ownerIn(request, env))) return json({ error: 'Please log in.', login: true }, 401);
  return null;
}
export { tooManyTries, countFail };

// TZS per 1 USD. Live rate (open.er-api.com, refreshed every 12 hours) unless the owner typed his own; 2,655 if nothing works.
export const FX_FALLBACK = 2655;
export async function tzsRate(env) {
  const own = Number(await env.TEAM_KV.get('fx:override'));
  if (own > 100) return { rate: own, source: 'yours' };
  const cached = await env.TEAM_KV.get('fx:live', 'json').catch(() => null);
  if (cached && cached.rate > 100 && Date.now() - cached.at < 12 * 3600000) return { rate: cached.rate, source: 'live', at: cached.at };
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', { cf: { cacheTtl: 3600 } });
    const d = await r.json();
    const rate = Number(d?.rates?.TZS);
    if (rate > 100) {
      await env.TEAM_KV.put('fx:live', JSON.stringify({ rate, at: Date.now() }));
      return { rate, source: 'live', at: Date.now() };
    }
  } catch {}
  if (cached && cached.rate > 100) return { rate: cached.rate, source: 'live', at: cached.at };
  return { rate: FX_FALLBACK, source: 'fallback' };
}
