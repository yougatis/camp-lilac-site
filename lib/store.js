// Receipts and expenses for the team bookings page.
// Files (photos, PDFs) live in Cloudflare R2 (binding RECEIPTS); the lists live in Cloudflare D1 (binding TEAM_DB).
// Nothing here is public: every endpoint that uses this checks the team login first.

export const EXPENSE_CATEGORIES = [
  'Food & drinks',
  'Staff wages',
  'Fuel & transport',
  'Utilities (power, water, gas, internet)',
  'Repairs & maintenance',
  'Housekeeping & guest supplies',
  'Commissions & booking fees',
  'Taxes, licences & bank fees',
  'Equipment & building',
  'Other',
];
export const PAID_WITH = ['Cash', 'Mobile money (M-Pesa, Mixx, Airtel Money)', 'Bank transfer', 'Card'];
export const CURRENCIES = ['TZS', 'USD'];

export const FILE_TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'image/heic': 'heic', 'image/heif': 'heif', 'application/pdf': 'pdf',
};
export const MAX_FILE = 10 * 1024 * 1024;
export const MAX_FILES = 5;
// Keys look like r/2026-12/<uuid>.jpg — the only shape the download endpoint accepts.
export const KEY_RE = /^r\/\d{4}-\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp|gif|heic|heif|pdf)$/;

let ready = false;
export async function db(env) {
  if (!env.TEAM_DB) return null;
  if (!ready) {
    await env.TEAM_DB.batch([
      env.TEAM_DB.prepare(`CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id INTEGER NOT NULL,
        pay TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        files TEXT NOT NULL DEFAULT '[]',
        staff TEXT NOT NULL,
        created_at TEXT NOT NULL)`),
      env.TEAM_DB.prepare('CREATE INDEX IF NOT EXISTS payments_booking ON payments (booking_id)'),
      env.TEAM_DB.prepare(`CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        category TEXT NOT NULL,
        what TEXT NOT NULL,
        amount REAL NOT NULL,
        currency TEXT NOT NULL,
        paid_with TEXT NOT NULL DEFAULT '',
        files TEXT NOT NULL DEFAULT '[]',
        staff TEXT NOT NULL,
        created_at TEXT NOT NULL,
        deleted_at TEXT,
        deleted_by TEXT)`),
      env.TEAM_DB.prepare('CREATE INDEX IF NOT EXISTS expenses_date ON expenses (date)'),
      // Safari requests and confirmed safaris (Gatis, 30 Dec 2026). Money boxes are typed by staff; totals show only on the owner page.
      env.TEAM_DB.prepare(`CREATE TABLE IF NOT EXISTS safaris (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        status TEXT NOT NULL DEFAULT 'request',
        origin TEXT NOT NULL DEFAULT 'manual',
        received_at TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        country TEXT NOT NULL DEFAULT '',
        date_from TEXT NOT NULL DEFAULT '',
        date_to TEXT NOT NULL DEFAULT '',
        adults INTEGER NOT NULL DEFAULT 0,
        children TEXT NOT NULL DEFAULT '',
        package TEXT NOT NULL DEFAULT '',
        arriving TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        source TEXT NOT NULL DEFAULT '',
        booking_number TEXT NOT NULL DEFAULT '',
        booking_ids TEXT NOT NULL DEFAULT '[]',
        revenue REAL,
        room_part REAL,
        expenses REAL,
        expenses_note TEXT NOT NULL DEFAULT '',
        staff TEXT NOT NULL DEFAULT '',
        dedupe TEXT,
        updated_at TEXT NOT NULL,
        deleted_at TEXT)`),
      env.TEAM_DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS safaris_dedupe ON safaris (dedupe)'),
    ]);
    // Added 21 Dec 2026: the dollar amount of a part payment.
    await env.TEAM_DB.prepare('ALTER TABLE payments ADD COLUMN amount REAL').run().catch(() => {});
    ready = true;
  }
  return env.TEAM_DB;
}

// files: [{ key, name, type }] coming from the page. Keeps only well-formed keys that really exist in storage.
export async function checkFiles(env, files) {
  if (!Array.isArray(files) || !files.length) return [];
  if (!env.RECEIPTS) return [];
  const out = [];
  for (const f of files.slice(0, MAX_FILES)) {
    const key = String(f?.key || '');
    if (!KEY_RE.test(key)) continue;
    const head = await env.RECEIPTS.head(key);
    if (!head) continue;
    out.push({ key, name: String(f.name || 'receipt').replace(/[\r\n"]/g, '').slice(0, 80), type: head.httpMetadata?.contentType || '' });
  }
  return out;
}

export const parseFiles = (s) => { try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };

// A website request that asks for a safari (not "No safari, stay only") goes into the Safari tab.
export const wantsSafari = (v) => !!String(v || '').trim() && !/no safari|stay only/i.test(String(v));
// d: { name, email, phone, country, checkin, checkout, adults, children, safari, arrival, message, source, source_detail, room }
export async function addSafariRequest(env, d, { origin = 'website', receivedAt = new Date().toISOString(), staff = '' } = {}) {
  const dbx = await db(env);
  if (!dbx) return null;
  const t = (v, n = 200) => String(v ?? '').trim().slice(0, n);
  const email = t(d.email).toLowerCase();
  // one row per guest per minute: the sheet import and the live form cannot both add the same request
  const dedupe = origin === 'manual' ? null : `${receivedAt.slice(0, 16)}|${email || t(d.name).toLowerCase()}`;
  const src = [t(d.source), t(d.source_detail)].filter(Boolean).join(' · ');
  const notes = [t(d.message, 2000), d.room ? `Room asked: ${t(d.room)}` : ''].filter(Boolean).join(' | ');
  const r = await dbx.prepare(`INSERT OR IGNORE INTO safaris (status, origin, received_at, name, email, phone, country, date_from, date_to, adults, children, package, arriving, notes, source, staff, dedupe, updated_at)
    VALUES ('request', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(origin, receivedAt, t(d.name, 120), email, t(d.phone, 40), t(d.country, 60), t(d.checkin, 10), t(d.checkout, 10), parseInt(d.adults, 10) || 0, t(d.children, 80), t(d.safari), t(d.arrival), notes, src, staff, dedupe, new Date().toISOString()).run();
  return r.meta?.changes ? r.meta.last_row_id : 0;
}
