// Narasumber & sertifikat narasumber (pemilik event / admin): tambah, ubah peran, tautkan ke akun pengguna,
// hapus, atur kalimat sertifikat, lalu buka sertifikat atau cetak massal — setara halaman web.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Empty, Field, T } from '@/components/ui';
import { api, getServer } from '@/lib/api';
import { C } from '@/lib/theme';

type Sp = { id: number; name: string; role: string; code: string; userId: number | null; email: string | null };
type Data = { speakers: Sp[]; speakerText: string; roles: string[]; eventSpeaker: string };
type Cand = { id: number; name: string; email: string };

export default function EventSpeakers() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const [d, setD] = useState<Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Narasumber');
  const [link, setLink] = useState<Cand | null>(null);
  const [q, setQ] = useState('');
  const [cands, setCands] = useState<Cand[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [text, setText] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await api<Data>('GET', `/api/events/${id}/speaker-certs`); setD(r); setText(r.speakerText); }
    catch (e) { Alert.alert('Narasumber', (e as Error).message); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const search = useCallback(async (term: string) => {
    if (term.trim().length < 2) { setCands(null); return; }
    setSearching(true);
    try { setCands((await api<{ users: Cand[] }>('GET', `/api/events/${id}/speaker-candidates?q=${encodeURIComponent(term.trim())}`)).users); }
    catch { setCands([]); } finally { setSearching(false); }
  }, [id]);
  const onQ = (v: string) => { setQ(v); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => search(v), 300); };

  async function add() {
    const n = name.trim();
    if (n.length < 2) return Alert.alert('Narasumber', 'Nama minimal 2 karakter.');
    setBusy(true);
    try {
      setD(await api<Data>('POST', `/api/events/${id}/speaker-certs`, { items: [{ name: n, role, userId: link?.id }] }));
      setName(''); setLink(null); setQ(''); setCands(null);
    } catch (e) { Alert.alert('Gagal menambah', (e as Error).message); }
    finally { setBusy(false); }
  }
  async function changeRole(s: Sp, r: string) {
    try { setD(await api<Data>('PATCH', `/api/events/${id}/speaker-certs/${s.id}`, { role: r })); } catch (e) { Alert.alert('Gagal', (e as Error).message); }
  }
  function remove(s: Sp) {
    Alert.alert('Hapus sertifikat narasumber?', `${s.name} — ${s.role}. Kode sertifikat tidak berlaku lagi.`, [{ text: 'Batal', style: 'cancel' }, { text: 'Hapus', style: 'destructive', onPress: async () => {
      try { setD(await api<Data>('DELETE', `/api/events/${id}/speaker-certs/${s.id}`)); } catch (e) { Alert.alert('Gagal', (e as Error).message); }
    } }]);
  }
  async function saveText() {
    try { const r = await api<Data>('PATCH', `/api/events/${id}/speaker-text`, { text: text.trim() }); setD(r); Alert.alert('Tersimpan', 'Kalimat sertifikat narasumber diperbarui.'); }
    catch (e) { Alert.alert('Gagal', (e as Error).message); }
  }
  const cycle = (s: Sp) => { if (!d) return; const i = d.roles.indexOf(s.role); changeRole(s, d.roles[(i + 1) % d.roles.length]); };

  return (
    <ScrollView contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[C.primary]} />}>
      <Stack.Screen options={{ title: 'Narasumber & Sertifikat' }} />
      {title ? <T w="bold" size={16}>{title}</T> : null}
      <T size={13.5} color={C.muted}>Sertifikat narasumber terbit tanpa syarat durasi, memakai desain sertifikat event, dan bisa diverifikasi lewat kode/QR.</T>

      <Card style={{ gap: 12 }}>
        <T w="bold" size={16}>Tambah narasumber</T>
        <Field label="Nama (beserta gelar)" value={name} onChangeText={setName} placeholder="mis. Prof. Andi Wijaya, Ph.D." maxLength={120} />
        <View style={{ gap: 8 }}>
          <T w="semibold" size={14} color={C.muted}>Peran</T>
          <View style={s.wrap}>
            {(d?.roles || ['Narasumber']).map(r => (
              <Pressable key={r} onPress={() => setRole(r)} style={[s.chip, role === r && { backgroundColor: C.primary, borderColor: C.primary }]} accessibilityRole="button" accessibilityState={{ selected: role === r }}>
                <T w="semibold" size={13} color={role === r ? '#fff' : C.text}>{r}</T>
              </Pressable>
            ))}
          </View>
        </View>
        {link ? (
          <View style={s.linked}>
            <Ionicons name="link" size={16} color={C.primaryDark} />
            <T size={13.5} style={{ flex: 1 }}>Ditautkan ke akun <T w="semibold">{link.name}</T> ({link.email})</T>
            <Pressable onPress={() => setLink(null)} hitSlop={8} accessibilityLabel="Lepas tautan"><Ionicons name="close-circle" size={20} color={C.muted} /></Pressable>
          </View>
        ) : (
          <View style={{ gap: 6 }}>
            <Field label="Tautkan ke akun (opsional)" value={q} onChangeText={onQ} placeholder="Cari nama/email pengguna…" autoCapitalize="none" />
            <T size={12} color={C.muted}>Bila ditautkan, sertifikat muncul di “Sertifikat Saya” milik narasumber.</T>
            {searching ? <ActivityIndicator color={C.primary} /> : null}
            {(cands || []).map(c => (
              <Pressable key={c.id} style={s.cand} onPress={() => { setLink(c); if (!name.trim()) setName(c.name); setCands(null); setQ(''); }}>
                <T w="semibold" size={14}>{c.name}</T><T size={12.5} color={C.muted}>{c.email}</T>
              </Pressable>
            ))}
          </View>
        )}
        <Button title="Tambah" icon="add" onPress={add} loading={busy} />
      </Card>

      <Card style={{ gap: 10 }}>
        <T w="bold" size={16}>Daftar narasumber {d ? `(${d.speakers.length})` : ''}</T>
        {d && !d.speakers.length ? <Empty icon="mic-outline" text={d.eventSpeaker ? `Belum ada sertifikat narasumber. Narasumber event: ${d.eventSpeaker}.` : 'Belum ada narasumber.'} /> : null}
        {(d?.speakers || []).map(sp => (
          <View key={sp.id} style={s.item}>
            <View style={{ flex: 1, gap: 2 }}>
              <T w="bold" size={15}>{sp.name}</T>
              <Pressable onPress={() => cycle(sp)} accessibilityLabel="Ganti peran"><T size={13} color={C.primaryDark}>{sp.role} · ketuk untuk ganti peran</T></Pressable>
              <T size={12} color={C.muted}>{sp.email ? `Akun: ${sp.email}` : 'Tanpa akun tertaut'} · {sp.code}</T>
            </View>
            <Pressable onPress={() => Linking.openURL(`${getServer()}/sertifikat/${sp.code}`)} hitSlop={8} style={s.ic} accessibilityLabel="Lihat sertifikat"><Ionicons name="ribbon-outline" size={20} color={C.primary} /></Pressable>
            <Pressable onPress={() => remove(sp)} hitSlop={8} style={s.ic} accessibilityLabel="Hapus"><Ionicons name="trash-outline" size={20} color={C.danger} /></Pressable>
          </View>
        ))}
        {d?.speakers.length ? <Button small variant="ghost" title="Cetak massal sertifikat narasumber" icon="print-outline" onPress={() => router.push({ pathname: '/web', params: { next: `/cetak-sertifikat/${id}`, title: 'Cetak sertifikat' } })} /> : null}
      </Card>

      <Card style={{ gap: 10 }}>
        <T w="bold" size={16}>Kalimat sertifikat narasumber</T>
        <Field value={text} onChangeText={setText} multiline style={{ minHeight: 80, textAlignVertical: 'top', paddingTop: 12 }} maxLength={220}
          placeholder="Kosong = kalimat bawaan, mis. “atas kontribusinya sebagai {peran} dalam {kategori}”" />
        <Button small variant="ghost" title="Simpan kalimat" icon="save-outline" onPress={saveText} />
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, minHeight: 36, borderRadius: 18, borderWidth: 1.5, borderColor: C.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  linked: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.soft, borderRadius: 12, padding: 10 },
  cand: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: '#fff' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.border },
  ic: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
});
