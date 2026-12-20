// Owner money page: set your own TZS rate ({ rate: 2700 }) or go back to the live rate ({ rate: 0 }).
import { json } from '../../../lib/team.js';
import { ownerGuard, tzsRate } from '../../../lib/owner.js';
export async function onRequestPost({ request, env }) {
  const no = await ownerGuard(request, env, { post: true });
  if (no) return no;
  const b = await request.json().catch(() => ({}));
  const rate = Number(b.rate);
  if (!rate) await env.TEAM_KV.delete('fx:override');
  else if (rate > 100 && rate < 100000) await env.TEAM_KV.put('fx:override', String(Math.round(rate)));
  else return json({ error: 'Write how many TZS one dollar is, e.g. 2700.' }, 400);
  return json({ ok: true, fx: await tzsRate(env) });
}
