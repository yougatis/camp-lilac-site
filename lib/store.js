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
