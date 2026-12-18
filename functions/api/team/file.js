// Team bookings page: receipt files (photos and PDFs).
// POST multipart { file } → stores it in R2, returns { key, name, type, size }.
// GET ?key=… → shows the file to a logged-in team member.
import { json, guard } from '../../../lib/team.js';
import { FILE_TYPES, MAX_FILE, KEY_RE } from '../../../lib/store.js';

export async function onRequestPost({ request, env }) {
  const no = await guard(request, env, { post: true });
  if (no) return no;
  if (!env.RECEIPTS) return json({ error: 'File storage is not switched on yet. Write the payment details in the note instead.' }, 503);
  const form = await request.formData().catch(() => null);
  const file = form && form.get('file');
  if (!file || typeof file === 'string') return json({ error: 'No file came through.' }, 400);
  const type = String(file.type || '').toLowerCase();
  const ext = FILE_TYPES[type];
  if (!ext) return json({ error: 'Only photos (JPG, PNG, HEIC) or PDF files.' }, 400);
  if (file.size > MAX_FILE) return json({ error: 'The file is bigger than 10 MB.' }, 400);
  const month = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 7);
  const key = `r/${month}/${crypto.randomUUID()}.${ext}`;
  const name = String(file.name || 'receipt').replace(/[\r\n"]/g, '').slice(0, 80);
  await env.RECEIPTS.put(key, file.stream(), { httpMetadata: { contentType: type }, customMetadata: { name } });
  return json({ ok: true, key, name, type, size: file.size });
}

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env);
  if (no) return no;
  if (!env.RECEIPTS) return json({ error: 'File storage is not switched on.' }, 503);
  const key = new URL(request.url).searchParams.get('key') || '';
  if (!KEY_RE.test(key)) return json({ error: 'Not found.' }, 404);
  const obj = await env.RECEIPTS.get(key);
  if (!obj) return json({ error: 'Not found.' }, 404);
  const type = obj.httpMetadata?.contentType || 'application/octet-stream';
  const name = (obj.customMetadata?.name || 'receipt').replace(/[^\w .-]/g, '_');
  return new Response(obj.body, {
    headers: {
      'Content-Type': type,
      'Content-Disposition': `inline; filename="${name}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      'X-Robots-Tag': 'noindex',
    },
  });
}
