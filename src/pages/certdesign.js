// Halaman mandiri editor desain sertifikat (dibuka dari aplikasi Android lewat WebView; juga bisa dari browser).
import { h, icon, api, toast, loadMe, getMe, fmtDate, requireLogin } from '../shared/common.js';
import { openCertEditor } from '../shared/certeditor.js';
import { renderCertDesign, CERT_TEMPLATES } from '../shared/certdesign.js';
import { logoMarkImg } from '../shared/eventform.js';

const slug = location.pathname.split('/')[2];
const root = document.getElementById('cdp');
const notify = (msg) => { try { window.ReactNativeWebView?.postMessage(JSON.stringify(msg)); } catch { /* bukan WebView */ } };

async function main() {
  await loadMe();
  if (!requireLogin()) return;
  const me = getMe();
  let ev;
  try { ({ event: ev } = await api('GET', `/api/events/${slug}`)); } catch (e) { root.replaceChildren(h('p', { class: 'ev-meta', text: e.message })); return; }
  if (!ev.isOwner) { root.replaceChildren(h('p', { class: 'ev-meta', text: 'Hanya penyelenggara event yang dapat mengatur desain sertifikat.' })); return; }
  let design = ev.certDesign || null, bgUrl = ev.certBgUrl || null;
  const sample = () => ({
    name: 'Nama Peserta Contoh', title: ev.title, category: ev.category, speaker: ev.speaker, dateText: fmtDate(ev.startsAt), durationText: '1 jam 30 menit',
    signerName: ev.signerName || 'Panitia Penyelenggara', signerTitle: ev.signerTitle || me.app.campus,
    code: 'CERT-ABCD-1234', verifyUrl: `${location.origin}/verifikasi/CERT-ABCD-1234`, app: me.app.name, campus: me.app.campus,
    sponsors: ev.sponsorsEnabled ? ev.sponsors : [],
  });
  const prev = h('div', { class: 'cd' });
  const tpl = h('b');
  const draw = () => { renderCertDesign(prev, design, sample(), { bgUrl, logoMark: () => logoMarkImg() }); tpl.textContent = CERT_TEMPLATES[design?.template || 'klasik'].name; };
  const open = () => openCertEditor({ design, bgUrl, sample: sample(), onSave: async (d, bgAct) => {
    try {
      await api('PATCH', `/api/events/${ev.id}`, { certDesign: d });
      if (bgAct?.file) { await api('POST', `/api/events/${ev.id}/cert-bg`, bgAct.file, { 'Content-Type': bgAct.file.type }); bgUrl = bgAct.url; }
      else if (bgAct?.remove) { await api('DELETE', `/api/events/${ev.id}/cert-bg`); bgUrl = null; }
      design = d; draw(); toast('Desain sertifikat tersimpan', 'success'); notify({ type: 'saved' });
    } catch (e) { toast(e.message, 'error'); }
  } });
  root.replaceChildren(
    h('h2', { text: 'Desain sertifikat' }), h('p', { class: 'ev-meta', text: ev.title }),
    h('div', { class: 'cdp-prev' }, prev),
    h('div', { class: 'ev-meta' }, 'Template: ', tpl),
    h('button', { class: 'btn btn-primary', type: 'button', onclick: open }, icon('pen', 16), 'Buka editor desain'));
  draw();
}
main();
