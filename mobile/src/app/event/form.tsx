// Buat / ubah event (khusus penyelenggara): judul, kategori, narasumber, jadwal (WIB), kuota, durasi minimal sertifikat,
// password event, penanda tangan, deskripsi, sertifikat otomatis, publikasi, logo sponsor, dan template sertifikat.
// Setara form web; editor visual (geser posisi teks sertifikat, latar sendiri) dibuka dari layar detail event.
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, SwitchRow, T } from '@/components/ui';
import { api, getServer, apiUpload, type EventInfo, type Sponsor } from '@/lib/api';
import { fromWib, pickImage, randomEventPw, wib, type PickedImage } from '@/lib/eventAdmin';
import { C } from '@/lib/theme';

const POS: { id: Sponsor['position']; label: string; hint?: string }[] = [
  { id: 'tl', label: 'Kiri atas' }, { id: 'tr', label: 'Kanan atas' }, { id: 'br', label: 'Kanan bawah', hint: 'dan di bawah tulisan “Didukung oleh” pada poster' },
];
const TEMPLATES: { id: string; name: string; desc: string }[] = [
  { id: 'klasik', name: 'Klasik', desc: 'Bingkai emerald ganda' }, { id: 'modern', name: 'Modern', desc: 'Pita hijau di kiri' },
  { id: 'elegan', name: 'Elegan', desc: 'Krem, bingkai emas' }, { id: 'minimal', name: 'Minimal', desc: 'Putih bersih' },
];

function Chip({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, on && { backgroundColor: C.primary, borderColor: C.primary }]} accessibilityRole="button" accessibilityState={{ selected: on }}>
      <T w="semibold" size={13.5} color={on ? '#fff' : C.text}>{text}</T>
    </Pressable>
  );
}

export default function EventForm() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const edit = !!slug;
  const [ev, setEv] = useState<EventInfo | null>(null);
  const [ready, setReady] = useState(!edit);
  const [cats, setCats] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const def = wib(Math.ceil(Date.now() / 1000 / 3600) * 3600 + 86400);
  const defEnd = wib(Math.ceil(Date.now() / 1000 / 3600) * 3600 + 86400 + 7200);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [sDate, setSDate] = useState(def.date); const [sTime, setSTime] = useState(def.time);
  const [eDate, setEDate] = useState(defEnd.date); const [eTime, setETime] = useState(defEnd.time);
  const [quota, setQuota] = useState('0');
  const [minMin, setMinMin] = useState('15');
  const [pwOn, setPwOn] = useState(false); const [pw, setPw] = useState(randomEventPw());
  const [signerName, setSignerName] = useState(''); const [signerTitle, setSignerTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [cert, setCert] = useState(true); const [pub, setPub] = useState(true);
  const [tpl, setTpl] = useState('klasik');
  const [spOn, setSpOn] = useState(false);
  const [existing, setExisting] = useState<Sponsor[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [pending, setPending] = useState<(PickedImage & { position: Sponsor['position'] })[]>([]);

  useEffect(() => {
    api<{ categories: string[] }>('GET', '/api/categories').then(r => { setCats(r.categories); setCategory(c => c || r.categories[0] || ''); }).catch(() => {});
  }, []);
  useEffect(() => {
    if (!slug) return;
    api<{ event: EventInfo }>('GET', `/api/events/${slug}`).then(({ event: e }) => {
      setEv(e); setTitle(e.title); setCategory(e.category); setSpeaker(e.speaker || ''); setDesc(e.description || '');
      const a = wib(e.startsAt), b = wib(e.endsAt); setSDate(a.date); setSTime(a.time); setEDate(b.date); setETime(b.time);
      setQuota(String(e.quota ?? 0)); setMinMin(String(e.minAttendMin ?? 15));
      setPwOn(!!e.hasPassword); if (e.password) setPw(e.password);
      setSignerName(e.signerName || ''); setSignerTitle(e.signerTitle || '');
      setCert(e.certificate); setPub(e.published !== false); setTpl(e.certDesign?.template && e.certDesign.template !== 'gambar' ? e.certDesign.template : 'klasik');
      setSpOn(!!e.sponsorsEnabled); setExisting(e.sponsors || []);
      setReady(true);
    }).catch(err => { Alert.alert('Event', (err as Error).message); router.back(); });
  }, [slug]);

  const catList = category && !cats.includes(category) ? [category, ...cats] : cats;
  const visibleExisting = existing.filter(x => !removed.includes(x.id));

  async function addLogo(position: Sponsor['position']) {
    try {
      const img = await pickImage(2);
      if (!img) return;
      if (visibleExisting.filter(x => x.position === position).length + pending.filter(x => x.position === position).length >= 8) return Alert.alert('Logo sponsor', 'Maksimal 8 logo per posisi.');
      setPending(p => [...p, { ...img, position }]);
    } catch (e) { Alert.alert('Logo sponsor', (e as Error).message); }
  }

  async function save() {
    const t = title.trim();
    if (t.length < 4) return Alert.alert('Judul event', 'Isi judul minimal 4 karakter.');
    const startsAt = fromWib(sDate, sTime), endsAt = fromWib(eDate, eTime);
    if (!startsAt || !endsAt) return Alert.alert('Jadwal', 'Gunakan format tanggal TTTT-BB-HH (mis. 2026-12-05) dan jam JJ:MM (mis. 09:00).');
    if (endsAt <= startsAt) return Alert.alert('Jadwal', 'Waktu selesai harus setelah waktu mulai.');
    const pwv = pw.trim().toUpperCase();
    if (pwOn && !/^[A-Z0-9]{6}$/.test(pwv)) return Alert.alert('Password event', 'Password harus 6 karakter huruf/angka. Ketuk “Acak” untuk membuat otomatis.');
    const body: Record<string, unknown> = {
      title: t, category, speaker: speaker.trim(), description: desc.trim(), startsAt, endsAt,
      quota: parseInt(quota, 10) || 0, minAttendMin: parseInt(minMin, 10) || 15, password: pwOn ? pwv : '',
      signerName: signerName.trim(), signerTitle: signerTitle.trim(), certificate: cert, published: pub, sponsorsEnabled: spOn,
    };
    if (!edit || tpl !== (ev?.certDesign?.template || 'klasik')) body.certDesign = { ...(ev?.certDesign || {}), template: tpl };
    setBusy(true);
    try {
      const { event: saved } = edit ? await api<{ event: EventInfo }>('PATCH', `/api/events/${ev!.id}`, body) : await api<{ event: EventInfo }>('POST', '/api/events', body);
      let failed = 0;
      for (const id of removed) { try { await api('DELETE', `/api/events/${saved.id}/sponsors/${id}`); } catch { failed++; } }
      for (const p of pending) {
        try { await apiUpload('POST', `/api/events/${saved.id}/sponsors`, p.uri, p.mime, { 'X-Position': p.position, 'X-Filename': encodeURIComponent(p.name) }); }
        catch (e) { failed++; Alert.alert('Logo sponsor', `${p.name}: ${(e as Error).message}`); }
      }
      if (edit) { Alert.alert('Event disimpan', failed ? 'Sebagian logo gagal diunggah.' : undefined); router.back(); }
      else {
        router.replace(`/event/${saved.slug}`);
        setTimeout(() => Alert.alert('Event dibuat', 'Lanjutkan: undang peserta, rancang poster, dan atur narasumber dari halaman ini.'), 400);
      }
    } catch (e) { Alert.alert('Gagal menyimpan', (e as Error).message); }
    finally { setBusy(false); }
  }

  if (!ready) return <View style={{ padding: 18 }}><T color={C.muted}>Memuat…</T></View>;
  return (
    <ScrollView contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: edit ? 'Ubah Event' : 'Buat Event' }} />
      <Card style={{ gap: 14 }}>
        <Field label="Judul event" value={title} onChangeText={setTitle} placeholder="mis. Webinar Edu Tech #10" maxLength={140} />
        <View style={{ gap: 8 }}>
          <T w="semibold" size={14} color={C.muted}>Kategori</T>
          <View style={s.wrap}>{catList.map(c => <Chip key={c} text={c} on={c === category} onPress={() => setCategory(c)} />)}</View>
        </View>
        <Field label="Narasumber" value={speaker} onChangeText={setSpeaker} placeholder="mis. Prof. Andi Wijaya, Ph.D." maxLength={200} />
        <Field label="Deskripsi" value={desc} onChangeText={setDesc} multiline numberOfLines={4} maxLength={4000} style={{ minHeight: 110, textAlignVertical: 'top', paddingTop: 12 }} />
      </Card>

      <Card style={{ gap: 14 }}>
        <T w="bold" size={16}>Jadwal (WIB)</T>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1.3 }}><Field label="Mulai — tanggal" value={sDate} onChangeText={setSDate} placeholder="2026-12-05" keyboardType="numbers-and-punctuation" /></View>
          <View style={{ flex: 1 }}><Field label="Jam" value={sTime} onChangeText={setSTime} placeholder="09:00" keyboardType="numbers-and-punctuation" /></View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1.3 }}><Field label="Selesai — tanggal" value={eDate} onChangeText={setEDate} placeholder="2026-12-05" keyboardType="numbers-and-punctuation" /></View>
          <View style={{ flex: 1 }}><Field label="Jam" value={eTime} onChangeText={setETime} placeholder="11:00" keyboardType="numbers-and-punctuation" /></View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><Field label="Kuota (0 = bebas)" value={quota} onChangeText={setQuota} keyboardType="number-pad" /></View>
          <View style={{ flex: 1 }}><Field label="Min. durasi sertifikat (menit)" value={minMin} onChangeText={setMinMin} keyboardType="number-pad" /></View>
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <SwitchRow label="Gunakan password event" desc="Peserta yang sudah login & membuka tautan event masuk langsung; password ditanya sekali saat pertama bergabung." value={pwOn} onChange={setPwOn} />
        {pwOn ? (
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}><Field label="Password (6 karakter)" value={pw} onChangeText={(v) => setPw(v.toUpperCase())} maxLength={6} autoCapitalize="characters" autoCorrect={false} style={{ letterSpacing: 4, fontWeight: '700' }} /></View>
            <Button small variant="ghost" title="Acak" icon="refresh" onPress={() => setPw(randomEventPw())} />
          </View>
        ) : null}
      </Card>

      <Card style={{ gap: 12 }}>
        <T w="bold" size={16}>Sertifikat</T>
        <SwitchRow label="Terbitkan sertifikat otomatis" desc="Untuk peserta yang hadir sesuai durasi minimum." value={cert} onChange={setCert} />
        <Field label="Nama penanda tangan" value={signerName} onChangeText={setSignerName} placeholder="mis. Dr. H. Ahmad Fauzi, M.Kom." maxLength={100} />
        <Field label="Jabatan penanda tangan" value={signerTitle} onChangeText={setSignerTitle} placeholder="mis. Dekan Fakultas Teknik dan Sains" maxLength={120} />
        <T size={12.5} color={C.muted}>Dikosongkan = “Panitia Penyelenggara” dan nama kampus.</T>
        <T w="semibold" size={14} color={C.muted}>Template</T>
        <View style={s.wrap}>{TEMPLATES.map(t => <Chip key={t.id} text={t.name} on={tpl === t.id} onPress={() => setTpl(t.id)} />)}</View>
        <T size={12.5} color={C.muted}>{TEMPLATES.find(t => t.id === tpl)?.desc}. Menggeser posisi teks dan memakai latar sendiri: simpan event, lalu buka “Desain sertifikat” di halaman event.</T>
      </Card>

      <Card style={{ gap: 12 }}>
        <SwitchRow label="Tampilkan logo sponsor" desc="Di sertifikat dan poster event. PNG/JPG/WebP, maks. 2 MB; latar transparan disarankan." value={spOn} onChange={setSpOn} />
        {spOn ? POS.map(p => {
          const mine = visibleExisting.filter(x => x.position === p.id);
          const news = pending.filter(x => x.position === p.id);
          return (
            <View key={p.id} style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}><T w="semibold" size={14.5}>{p.label}</T>{p.hint ? <T size={12} color={C.muted}>{p.hint}</T> : null}</View>
                <Button small variant="ghost" title="Tambah logo" icon="image-outline" onPress={() => addLogo(p.id)} />
              </View>
              <View style={s.wrap}>
                {mine.map(x => (
                  <View key={x.id} style={s.logo}><Image source={{ uri: getServer() + x.url }} style={s.logoImg} resizeMode="contain" />
                    <Pressable style={s.x} onPress={() => setRemoved(r => [...r, x.id])} accessibilityLabel="Hapus logo"><Ionicons name="close" size={14} color="#fff" /></Pressable></View>
                ))}
                {news.map(x => (
                  <View key={x.uri} style={[s.logo, { borderColor: C.primary, borderStyle: 'dashed' }]}><Image source={{ uri: x.uri }} style={s.logoImg} resizeMode="contain" />
                    <Pressable style={s.x} onPress={() => setPending(l => l.filter(y => y.uri !== x.uri))} accessibilityLabel="Batalkan logo"><Ionicons name="close" size={14} color="#fff" /></Pressable></View>
                ))}
                {!mine.length && !news.length ? <T size={12.5} color={C.muted}>Belum ada logo.</T> : null}
              </View>
            </View>
          );
        }) : null}
      </Card>

      <Card><SwitchRow label="Publikasikan" desc="Tampil di halaman Event untuk semua pengguna." value={pub} onChange={setPub} /></Card>
      <Button title={edit ? 'Simpan perubahan' : 'Buat Event'} icon="checkmark" onPress={save} loading={busy} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, minHeight: 38, borderRadius: 19, borderWidth: 1.5, borderColor: C.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 84, height: 60, borderRadius: 10, borderWidth: 1.5, borderColor: C.border, backgroundColor: '#fff', padding: 4 },
  logoImg: { width: '100%', height: '100%' },
  x: { position: 'absolute', top: -7, right: -7, width: 22, height: 22, borderRadius: 11, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center' },
});
