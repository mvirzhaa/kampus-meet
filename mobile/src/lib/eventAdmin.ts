// Pembantu fitur penyelenggara event di aplikasi: pilih gambar, tanggal/jam WIB, serah-terima sesi ke WebView.
import * as ImagePicker from 'expo-image-picker';
import { api, getServer } from './api';

export type PickedImage = { uri: string; mime: string; name: string };

/** Pilih satu gambar dari galeri (PNG/JPG/WebP). Melempar Error bila melebihi batas ukuran. */
export async function pickImage(maxMB: number): Promise<PickedImage | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  const mime = a.mimeType || (/\.png$/i.test(a.uri) ? 'image/png' : /\.webp$/i.test(a.uri) ? 'image/webp' : 'image/jpeg');
  if (!/^image\/(png|jpeg|webp)$/.test(mime)) throw new Error('Gunakan gambar PNG, JPG, atau WebP.');
  if (a.fileSize && a.fileSize > maxMB * 1024 * 1024) throw new Error(`Ukuran gambar maksimal ${maxMB} MB.`);
  return { uri: a.uri, mime, name: (a.fileName || 'gambar').replace(/\.[a-z0-9]+$/i, '') };
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Detik UTC → { date: 'TTTT-BB-HH', time: 'JJ:MM' } dalam WIB (UTC+7), konsisten dengan layar Jadwalkan. */
export function wib(sec: number) {
  const d = new Date((sec + 7 * 3600) * 1000);
  return { date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` };
}
/** 'TTTT-BB-HH' + 'JJ:MM' (WIB) → detik UTC, atau null bila format salah. */
export function fromWib(date: string, time: string): number | null {
  const m = date.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); const t = time.trim().match(/^(\d{1,2})[.:](\d{2})$/);
  if (!m || !t) return null;
  const v = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]) / 1000 - 7 * 3600;
  return Number.isFinite(v) ? v : null;
}

const PW_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const randomEventPw = () => Array.from({ length: 6 }, () => PW_CHARS[Math.floor(Math.random() * PW_CHARS.length)]).join('');
export const randomRoomPw = () => Array.from({ length: 6 }, () => String(Math.floor(Math.random() * 10))).join('');

/** Alamat halaman web yang sudah masuk sebagai pengguna ini (kode sekali pakai, berlaku 60 detik). */
export async function handoffUrl(next: string): Promise<string> {
  const r = await api<{ path: string }>('POST', '/api/auth/handoff', { next });
  return getServer() + r.path;
}
