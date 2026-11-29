// Serah-terima sesi dari aplikasi Android ke WebView: editor visual (poster, desain sertifikat) adalah halaman web,
// sedangkan aplikasi memakai token Bearer. Aplikasi meminta kode sekali pakai (berlaku 60 detik), lalu WebView membuka
// /auth/handoff?c=… yang menukarnya dengan sesi cookie biasa dan mengalihkan ke halaman tujuan (daftar putih).
import { now } from './db.js';
import { HttpError, json, readJson } from './http.js';
import { requireUser, requireCsrf, createSession } from './auth.js';
import { randomToken, sha256 } from './security.js';

const TTL = 60;
const codes = new Map(); // sha256(kode) → { uid, next, exp }
const NEXT_RE = /^\/(poster|desain-sertifikat|cetak-sertifikat)\/[\w-]{1,80}\/?$/;
setInterval(() => { const t = now(); for (const [k, v] of codes) if (v.exp < t) codes.delete(k); }, 30_000).unref();

export function registerHandoffRoutes(r) {
  r.post('/api/auth/handoff', async (req, res) => {
    const u = requireUser(req); requireCsrf(req);
    const b = await readJson(req, 2048);
    const next = String(b.next || '');
    if (!NEXT_RE.test(next)) throw new HttpError(400, 'Halaman tujuan tidak diizinkan.');
    if (codes.size > 5000) throw new HttpError(429, 'Terlalu banyak permintaan.');
    const code = randomToken(24);
    codes.set(sha256(code), { uid: u.id, next, exp: now() + TTL });
    json(res, 200, { path: `/auth/handoff?c=${encodeURIComponent(code)}` });
  });
}

/** GET /auth/handoff?c=… → buat sesi cookie lalu alihkan ke halaman tujuan. */
export async function handoffPage(req, res, url) {
  const key = sha256(String(url.searchParams.get('c') || ''));
  const h = codes.get(key);
  codes.delete(key); // sekali pakai
  if (!h || h.exp < now()) throw new HttpError(410, 'Tautan sudah kedaluwarsa. Tutup lalu buka lagi dari aplikasi.');
  await createSession(req, res, h.uid, { log: false });
  res.writeHead(302, { Location: h.next, 'Cache-Control': 'no-store' });
  res.end();
}
