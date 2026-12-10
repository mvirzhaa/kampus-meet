// Penyaring gema transkripsi: memastikan yang dicatat sebagai ucapan SAYA memang suara saya,
// bukan suara peserta lain yang keluar dari speaker laptop lalu tertangkap mikrofon.
//
// Dua lapis:
// 1. Pengenal suara diberi jalur mikrofon yang SUDAH melewati peredam gema (echo cancellation) milik
//    WebRTC — bila browser mendukung SpeechRecognition.start(audioTrack) (Chrome versi baru).
// 2. Detektor suara lokal: mengukur level jalur mikrofon yang sudah diredam gemanya. Suara dari speaker
//    hampir hilang di jalur ini, sedangkan suara saya tetap kuat. Kalimat yang dikenali saat jalur ini sepi
//    dianggap berasal dari speaker dan dibuang. Saat peserta lain sedang berbicara, ambang dinaikkan.
import { Track } from 'livekit-client';
import { store, on } from './store.js';

const TICK_MS = 40;
const KEEP_MS = 30000;
let ctx = null; let analyser = null; let source = null; let buf = null; let timer = 0;
let curTrack = null;           // MediaStreamTrack yang sedang diukur
let floor = -62;               // perkiraan derau latar (dBFS), menyesuaikan otomatis
let remoteTalking = false;     // ada peserta lain yang sedang berbicara (dari server LiveKit)
let openAt = 0; let lastVoiceAt = 0;
const segs = [];               // [mulai, selesai] potongan suara saya (performance.now())
let level = -100;

function micTrack() {
  const pub = store.room?.localParticipant.getTrackPublication(Track.Source.Microphone);
  if (!pub || pub.isMuted || !pub.track) return null;
  const t = pub.track.mediaStreamTrack;
  return t && t.readyState === 'live' ? t : null;
}

function detach() {
  clearInterval(timer); timer = 0;
  try { source?.disconnect(); } catch { /* abaikan */ }
  source = null; analyser = null; curTrack = null;
  if (openAt) { segs.push([openAt, lastVoiceAt]); openAt = 0; }
}

function attach() {
  const t = micTrack();
  if (t === curTrack && timer) return;
  detach();
  if (!t) return;
  try {
    ctx = ctx && ctx.state !== 'closed' ? ctx : new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    source = ctx.createMediaStreamSource(new MediaStream([t]));
    analyser = ctx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0;
    source.connect(analyser);                       // tidak disambungkan ke speaker: hanya diukur
    buf = new Float32Array(analyser.fftSize);
    curTrack = t;
    timer = setInterval(tick, TICK_MS);
  } catch { detach(); }
}

function tick() {
  if (!analyser) return;
  if (curTrack?.readyState !== 'live') { attach(); return; }
  analyser.getFloatTimeDomainData(buf);
  let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  const db = 20 * Math.log10(Math.sqrt(sum / buf.length) + 1e-9);
  level = db;
  const now = performance.now();
  // Derau latar diperbarui hanya dari bagian yang tenang
  if (db < floor + 6) floor = Math.min(-45, Math.max(-80, floor + (db - floor) * 0.03));
  const thr = Math.max(floor + 10, -52) + (remoteTalking ? 8 : 0);
  if (db > thr) {
    if (!openAt) openAt = now;
    lastVoiceAt = now;
  } else if (openAt && now - lastVoiceAt > 180) {
    segs.push([openAt, lastVoiceAt]); openAt = 0;
  }
  while (segs.length && now - segs[0][1] > KEEP_MS) segs.shift();
}

/** Detektor siap (mikrofon menyala & bisa diukur). Bila tidak siap, penyaring tidak membuang apa pun. */
export const gateReady = () => !!analyser && ctx?.state === 'running';

/** Lama (ms) suara saya terdengar di jalur mikrofon (sudah bebas gema) antara t0..t1 (performance.now()). */
export function voiceMs(t0, t1 = performance.now()) {
  let ms = 0;
  const all = openAt ? [...segs, [openAt, lastVoiceAt]] : segs;
  for (const [a, b] of all) { const s = Math.max(a, t0); const e = Math.min(b + TICK_MS, t1); if (e > s) ms += e - s; }
  return ms;
}

/** Suara saya terdengar dalam `ms` terakhir. */
export const recentVoice = (ms) => !!lastVoiceAt && performance.now() - lastVoiceAt < ms;

/**
 * Salinan jalur mikrofon yang sudah diredam gemanya, untuk SpeechRecognition.start(track).
 * Pemanggil wajib menghentikan (stop) salinannya setelah selesai.
 */
export function srTrack() {
  const t = micTrack();
  try { return t ? t.clone() : null; } catch { return null; }
}

export const gateDebug = () => ({ ready: gateReady(), level: Math.round(level), floor: Math.round(floor), remoteTalking, segs: segs.length });

export function initVoiceGate() {
  on('local-tracks', attach);
  on('participants', attach);
  on('speaking', (set) => { remoteTalking = [...set].some(id => id !== store.identity); });
  // Browser menahan AudioContext sampai ada interaksi pengguna
  const resume = () => { if (ctx?.state === 'suspended') ctx.resume().catch(() => {}); };
  addEventListener('pointerdown', resume, true); addEventListener('keydown', resume, true);
  attach();
}
