// Team bookings page: payment proof saved for one booking (receipts and confirmation notes).
// GET ?id=<Beds24 booking id of the group's first room> → { records: [...] }, newest first.
import { json, guard } from '../../../lib/team.js';
import { db, parseFiles } from '../../../lib/store.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  const d = await db(env);
  if (!d) return json({ records: [] });
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return json({ error: 'Which booking?' }, 400);
  const { results } = await d.prepare('SELECT id, pay, note, files, staff, created_at, amount FROM payments WHERE booking_id = ? ORDER BY id DESC LIMIT 50').bind(id).all();
  return json({ records: (results || []).map((r) => ({ ...r, files: parseFiles(r.files) })) });
}
