// Owner money page: GET status, POST { password } to log in, POST { logout: true } to log out.
import { json, sameOrigin, same } from '../../../lib/team.js';
import { ownerConfigured, ownerIn, ownerCookie, ownerClear, tooManyTries, countFail } from '../../../lib/owner.js';

export async function onRequestGet({ request, env }) {
  if (!ownerConfigured(env)) return json({ configured: false, missing: !env.OWNER_PASSWORD ? 'password' : String(env.OWNER_PASSWORD).length < 12 ? 'password-too-short' : 'storage' });
  return json({ configured: true, loggedIn: await ownerIn(request, env) });
}
export async function onRequestPost({ request, env }) {
  if (!ownerConfigured(env)) return json({ error: 'The owner page is not switched on yet.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Not allowed.' }, 403);
  const b = await request.json().catch(() => ({}));
  if (b.logout) return json({ ok: true }, 200, { 'Set-Cookie': ownerClear() });
  const t = await tooManyTries(request, env);
  if (t.blocked) return json({ error: 'Too many wrong tries. Please wait 15 minutes.' }, 429);
  if (!(await same(String(b.password || ''), env.OWNER_PASSWORD))) {
    await countFail(env, t.ip, t.n);
    return json({ error: 'Wrong password.' }, 401);
  }
  return json({ ok: true }, 200, { 'Set-Cookie': await ownerCookie(env) });
}
