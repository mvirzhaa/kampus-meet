// Jendela mengambang (seperti Google Meet): saat berbagi layar lalu pindah ke tab/aplikasi lain, peserta
// tetap terlihat dalam jendela kecil yang selalu di atas (Document Picture-in-Picture, Chrome/Edge 116+).
// - Terbuka otomatis saat mulai berbagi layar (bila browser mengizinkan) dan saat pindah tab
//   (Chrome: "picture-in-picture otomatis" untuk situs yang memakai kamera/mikrofon).
// - Bisa diciutkan menjadi bilah tipis (hanya pembicara + tombol), dibentangkan lagi, atau ditutup.
// - Tombol: mikrofon, kamera, hentikan berbagi layar, kembali ke meeting.
import { Track } from 'livekit-client';
import { h, icon, initials, toast } from '../shared/common.js';
import { store, on, colorFor, allParticipants, roleOf } from './store.js';
import { isSpeaking } from './media.js';

export const pipSupported = () => 'documentPictureInPicture' in window;
const SIZE = { open: { width: 320, height: 400 }, mini: { width: 320, height: 92 } };
const MAX_TILES = 4;
let win = null; let root = null; let grid = null; let bar = null;
let collapsed = (() => { try { return localStorage.getItem('km:pip-mini') === '1'; } catch { return false; } })();
let dismissed = false;          // ditutup pengguna selama sesi berbagi layar ini → jangan dibuka otomatis lagi
let openedForShare = false;
const vids = new Map();         // identity -> { box, video, track }
let tickTimer = 0;
let lastSpeaker = null;

const lp = () => store.room?.localParticipant;
const sharingNow = () => !!lp()?.getTrackPublication(Track.Source.ScreenShare);
const mainBtn = (id) => document.getElementById(id);

function camTrack(p) {
  const pub = p.getTrackPublication(Track.Source.Camera);
  return pub && !pub.isMuted && pub.track ? pub.track : null;
}
function micOn(p) { const pub = p.getTrackPublication(Track.Source.Microphone); return !!pub && !pub.isMuted; }

// Urutan: pembicara aktif, lalu yang berkamera, lalu lainnya. Diri sendiri di akhir.
function pickParticipants() {
  const me = lp();
  const others = allParticipants().filter(p => p !== me && roleOf(p.identity) !== 'recorder');
  const speaking = others.filter(p => isSpeaking(p.identity));
  if (speaking[0]) lastSpeaker = speaking[0].identity;
  const score = (p) => (isSpeaking(p.identity) ? 4 : 0) + (p.identity === lastSpeaker ? 2 : 0) + (camTrack(p) ? 1 : 0);
  const list = others.sort((a, b) => score(b) - score(a)).slice(0, MAX_TILES - 1);
  if (me) list.push(me);
  return list;
}

function copyStyles(doc) {
  for (const n of document.querySelectorAll('link[rel="stylesheet"], style')) doc.head.append(n.cloneNode(true));
  const st = doc.createElement('style');
  st.textContent = PIP_CSS;
  doc.head.append(st);
}

function tile(p) {
  let v = vids.get(p.identity);
  if (!v) {
    const video = h('video', { autoplay: true, playsinline: true, muted: true });
    const av = h('span', { class: 'pip-av', style: { background: colorFor(p.identity) } });
    const name = h('span', { class: 'pip-name' });
    const mic = h('span', { class: 'pip-mic' }, icon('mic-off', 13));
    const box = h('div', { class: 'pip-tile' }, av, video, h('div', { class: 'pip-label' }, mic, name));
    v = { box, video, av, name, mic, track: null };
    vids.set(p.identity, v);
  }
  return v;
}

function render() {
  if (!win || !root) return;
  const me = lp(); if (!me) return;
  root.classList.toggle('mini', collapsed);
  // Bilah atas: pembicara saat ini
  const sp = allParticipants().find(p => p !== me && isSpeaking(p.identity));
  bar.querySelector('.pip-now').textContent = sp ? `${sp.name} sedang berbicara` : sharingNow() ? 'Anda sedang berbagi layar' : 'UIKA Meet';
  bar.querySelector('.pip-dot').classList.toggle('on', !!sp);
  // Tombol
  const micEl = root.querySelector('[data-a="mic"]'); const camEl = root.querySelector('[data-a="cam"]'); const scrEl = root.querySelector('[data-a="screen"]');
  const mOn = micOn(me); const cOn = !!camTrack(me);
  micEl.replaceChildren(icon(mOn ? 'mic' : 'mic-off', 18)); micEl.classList.toggle('off', !mOn); micEl.title = mOn ? 'Matikan mikrofon' : 'Nyalakan mikrofon';
  micEl.hidden = !!mainBtn('btn-mic')?.hidden;
  camEl.replaceChildren(icon(cOn ? 'video' : 'video-off', 18)); camEl.classList.toggle('off', !cOn); camEl.title = cOn ? 'Matikan kamera' : 'Nyalakan kamera';
  camEl.hidden = !!mainBtn('btn-cam')?.hidden;
  scrEl.hidden = !sharingNow();
  if (collapsed) return;
  // Ubin peserta
  const list = pickParticipants();
  const keep = new Set(list.map(p => p.identity));
  for (const [id, v] of vids) if (!keep.has(id)) { if (v.track) v.track.detach(v.video); v.box.remove(); vids.delete(id); }
  grid.dataset.n = String(list.length);
  list.forEach((p, i) => {
    const v = tile(p);
    if (grid.children[i] !== v.box) grid.insertBefore(v.box, grid.children[i] || null);
    v.name.textContent = p === me ? `${p.name} (Anda)` : p.name;
    v.av.textContent = initials(p.name);
    v.mic.hidden = micOn(p);
    v.box.classList.toggle('talking', isSpeaking(p.identity));
    const t = camTrack(p);
    if (t !== v.track) {
      if (v.track) v.track.detach(v.video);
      v.track = t;
      // Elemen sudah berada di jendela PiP sebelum attach → LiveKit menganggapnya terlihat walau tab
      // meeting sedang di belakang, sehingga video tidak dijeda.
      if (t) t.attach(v.video);
    }
    v.box.classList.toggle('has-video', !!t);
    v.video.classList.toggle('mirror', p === me);
  });
}

function setCollapsed(v) {
  collapsed = v;
  try { localStorage.setItem('km:pip-mini', v ? '1' : '0'); } catch { /* abaikan */ }
  const s = v ? SIZE.mini : SIZE.open;
  try { win?.resizeTo(s.width, s.height + (win.outerHeight - win.innerHeight)); } catch { /* butuh klik di jendela PiP */ }
  render();
}

function build() {
  const doc = win.document;
  doc.title = 'UIKA Meet';
  copyStyles(doc);
  const btn = (a, ic, title, cls = '') => h('button', { class: `pip-btn ${cls}`, type: 'button', 'data-a': a, title, 'aria-label': title }, icon(ic, 18));
  bar = h('div', { class: 'pip-bar' },
    h('span', { class: 'pip-dot' }), h('span', { class: 'pip-now' }),
    btn('toggle', 'chevron-up', 'Ciutkan / bentangkan', 'ghost'),
    btn('close', 'x', 'Tutup jendela mengambang', 'ghost'));
  grid = h('div', { class: 'pip-grid' });
  const ctl = h('div', { class: 'pip-ctl' },
    btn('mic', 'mic', 'Mikrofon'), btn('cam', 'video', 'Kamera'),
    btn('screen', 'monitor-x', 'Hentikan berbagi layar', 'danger'),
    btn('back', 'maximize', 'Kembali ke meeting', 'ghost'));
  root = h('div', { class: 'pip-root' }, bar, grid, ctl);
  doc.body.className = 'pip-body';
  doc.body.append(root);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'toggle') setCollapsed(!collapsed);
    else if (a === 'close') { dismissed = true; win?.close(); }
    else if (a === 'mic') mainBtn('btn-mic')?.click();
    else if (a === 'cam') mainBtn('btn-cam')?.click();
    else if (a === 'screen') mainBtn('btn-screen')?.click();
    else if (a === 'back') { try { window.focus(); } catch { /* abaikan */ } win?.close(); }
    setTimeout(render, 300);
  });
}

function cleanup() {
  for (const v of vids.values()) if (v.track) v.track.detach(v.video);
  vids.clear(); clearInterval(tickTimer); tickTimer = 0;
  win = null; root = null; grid = null; bar = null;
  document.body.classList.remove('pip-open');
}

/** Buka jendela mengambang. Mengembalikan false bila browser menolak (perlu klik pengguna) / tidak didukung. */
export async function openPip() {
  if (!pipSupported() || !store.room) return false;
  if (win) return true;
  try {
    const s = collapsed ? SIZE.mini : SIZE.open;
    win = await window.documentPictureInPicture.requestWindow({ ...s, disallowReturnToOpener: false, preferInitialWindowPlacement: false });
  } catch { win = null; return false; }
  build();
  win.addEventListener('pagehide', cleanup, { once: true });
  document.body.classList.add('pip-open');
  tickTimer = setInterval(render, 1000);
  render();
  return true;
}
export function closePip() { try { win?.close(); } catch { /* abaikan */ } }
export const pipOpen = () => !!win;

// Mulai/berhenti berbagi layar
let wasSharing = false;
async function shareChanged() {
  const now = sharingNow();
  if (now && !wasSharing) {
    dismissed = false;
    openedForShare = await openPip();
    if (!openedForShare && pipSupported()) toast('Klik "Jendela mengambang" agar peserta tetap terlihat saat Anda pindah ke aplikasi lain.', 'info', 6000);
  } else if (!now && wasSharing) {
    if (openedForShare) closePip();
    openedForShare = false;
  }
  wasSharing = now;
  render();
}

export function initPip() {
  if (!pipSupported()) return;
  const m = document.getElementById('m-pip');
  if (m) { m.hidden = false; m.addEventListener('click', () => { if (win) { dismissed = true; closePip(); } else openPip(); }); }
  // Chrome membuka PiP otomatis saat pengguna pindah tab, bila situs mendaftarkan aksi ini
  // (berlaku untuk situs yang sedang memakai kamera/mikrofon/berbagi layar).
  try {
    navigator.mediaSession?.setActionHandler('enterpictureinpicture', async () => {
      if (dismissed && sharingNow()) return;
      if (await openPip()) openedForShare = openedForShare || sharingNow();
    });
  } catch { /* browser belum mendukung PiP otomatis */ }
  on('local-tracks', shareChanged);
  on('participants', render);
  on('speaking', render);
}

const PIP_CSS = `
html, body.pip-body { margin: 0; height: 100%; background: #0b1512; color: #fff; overflow: hidden; font-family: inherit; }
.pip-root { display: flex; flex-direction: column; height: 100vh; }
.pip-bar { display: flex; align-items: center; gap: 6px; padding: 6px 6px 6px 10px; background: #0f1f1a; min-height: 36px; }
.pip-now { flex: 1; font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pip-dot { width: 8px; height: 8px; border-radius: 50%; background: #4b5a55; flex: none; }
.pip-dot.on { background: #34d399; box-shadow: 0 0 0 3px rgba(52, 211, 153, .25); }
.pip-grid { flex: 1; display: grid; gap: 4px; padding: 4px; min-height: 0; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; }
.pip-grid[data-n="1"] { grid-template-columns: 1fr; }
.pip-grid[data-n="2"] { grid-template-columns: 1fr; }
.pip-grid[data-n="3"] > :first-child { grid-column: 1 / -1; }
.pip-tile { position: relative; background: #17302a; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: 0; outline: 2px solid transparent; transition: outline-color .15s; }
.pip-tile.talking { outline-color: #34d399; }
.pip-tile video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: none; }
.pip-tile video.mirror { transform: scaleX(-1); }
.pip-tile.has-video video { display: block; }
.pip-tile.has-video .pip-av { display: none; }
.pip-av { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; color: #fff; }
.pip-label { position: absolute; left: 4px; bottom: 4px; right: 4px; display: flex; align-items: center; gap: 4px; font-size: 11px; }
.pip-name { background: rgba(0,0,0,.55); padding: 1px 6px; border-radius: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pip-mic { background: #dc2626; border-radius: 50%; width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.pip-mic[hidden] { display: none; }
.pip-ctl { display: flex; justify-content: center; gap: 8px; padding: 6px; background: #0f1f1a; }
.pip-btn { width: 36px; height: 36px; border-radius: 50%; border: 0; background: #23403a; color: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex: none; }
.pip-btn:hover { filter: brightness(1.15); }
.pip-btn.off { background: #dc2626; }
.pip-btn.danger { background: #dc2626; }
.pip-btn.ghost { background: transparent; }
.pip-btn[hidden] { display: none; }
.pip-bar .pip-btn { width: 28px; height: 28px; }
.pip-root.mini .pip-grid { display: none; }
.pip-root.mini .pip-bar [data-a="toggle"] svg { transform: rotate(180deg); }
.pip-root.mini .pip-ctl { padding: 4px 6px 6px; }
`;
