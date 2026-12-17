// Team booking page: connect the page to Beds24, once.
// Gatis makes an invite code in Beds24 (Settings > Marketplace > API) and pastes it into the page himself.
// The code is swapped for a refresh token, which is stored in KV and never shown again.
import { json, guard, connect, connected, clean } from '../../../lib/team.js';

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  const b = await request.json().catch(() => ({}));
  const code = clean(b.code, 400);
  if (!code) return json({ error: 'Paste the invite code from Beds24.' }, 400);
  if ((await connected(env)) && !b.replace) return json({ error: 'Beds24 is already connected.', connected: true }, 409);
  const r = await connect(env, code);
  if (!r.ok) return json({ error: r.error }, 400);
  return json({ ok: true, connected: true });
}
