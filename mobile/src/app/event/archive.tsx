// Rekaman & transkrip event (pemilik event / admin): unduh rekaman dari Google Drive dan simpan/bagikan transkrip
// tiap sesi sebagai teks. Versi PDF/Word tersedia lewat tombol "Buka versi web".
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, RefreshControl, ScrollView, Share, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Button, Card, Empty, T } from '@/components/ui';
import { api, getServer } from '@/lib/api';
import { fmtDateTime } from '@/lib/format';
import { C } from '@/lib/theme';

type Rec = { id: number; status: string; startedAt: number; durationSec: number | null; size: number | null; error: string | null; fileLink: string | null; downloadLink: string | null; progress: number | null };
type Sess = { session: number; n: number; first: number; last: number };
type Line = { name: string; lang: string; text: string; ts: number; user_id: number | null; tr_lang: string | null; tr_text: string | null };
const STATUS: Record<string, string> = { recording: 'Sedang merekam', pending_upload: 'Menunggu unggah', uploading: 'Mengunggah ke Drive', uploaded: 'Tersimpan di Google Drive', failed: 'Gagal' };
const dur = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} j ${m} mnt` : `${m} mnt`; };
const clock = (t: number) => new Date(t * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const tag = (l: string | null) => (l === 'en-US' ? 'EN' : 'ID');

export default function EventArchive() {
  const { roomId, title } = useLocalSearchParams<{ roomId: string; title?: string }>();
  const [rec, setRec] = useState<{ mode: string; recordings: Rec[] } | null>(null);
  const [tr, setTr] = useState<{ sessions: Sess[]; retentionDays?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [a, b] = await Promise.all([api<{ mode: string; recordings: Rec[] }>('GET', `/api/rooms/${roomId}/recordings`), api<{ sessions: Sess[]; retentionDays?: number }>('GET', `/api/rooms/${roomId}/transcripts`)]);
      setRec(a); setTr(b);
    } catch (e) { Alert.alert('Rekaman & transkrip', (e as Error).message); }
    finally { setLoading(false); }
  }, [roomId]);
  useEffect(() => { load(); }, [load]);

  async function shareTranscript(s: Sess) {
    setBusy(s.session);
    try {
      const { lines } = await api<{ lines: Line[] }>('GET', `/api/rooms/${roomId}/transcripts?session=${s.session}`);
      const text = `Transkrip otomatis — ${title || roomId}\nRoom: ${roomId}\nSesi: ${fmtDateTime(s.first)}\n\n` +
        lines.map(l => `[${clock(l.ts)}] ${l.name}${l.user_id ? '' : ' (tamu)'} (${tag(l.lang)}): ${l.text}` + (l.tr_text ? `\n           [${tag(l.tr_lang)}] ${l.tr_text}` : '')).join('\n');
      // Simpan sebagai berkas .txt lalu buka dialog "Simpan ke / Bagikan" (Files, Drive, WhatsApp, dll.)
      const name = `transkrip-${roomId}-${new Date(s.first * 1000).toISOString().slice(0, 10)}.txt`;
      if (await Sharing.isAvailableAsync()) {
        const f = new File(Paths.cache, name);
        if (f.exists) f.delete();
        f.create(); f.write(text);
        await Sharing.shareAsync(f.uri, { mimeType: 'text/plain', dialogTitle: 'Simpan transkrip', UTI: 'public.plain-text' });
      } else await Share.share({ title: `Transkrip ${title || ''}`.trim(), message: text });
    } catch (e) { Alert.alert('Transkrip', (e as Error).message); }
    finally { setBusy(null); }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 18, gap: 12, paddingBottom: 40 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[C.primary]} />}>
      <Stack.Screen options={{ title: 'Rekaman & Transkrip' }} />
      {title ? <T w="bold" size={16}>{title}</T> : null}

      <T w="bold" size={16} style={{ marginTop: 4 }}>Rekaman {rec ? `(${rec.recordings.length})` : ''}</T>
      {rec && !rec.recordings.length ? <Card><Empty icon="videocam-outline" text={rec.mode === 'egress' ? 'Belum ada rekaman. Mulai rekam dari dalam ruang meeting event; hasilnya otomatis tersimpan di Google Drive.' : 'Perekaman server belum diaktifkan admin.'} /></Card> : null}
      {(rec?.recordings || []).map(r => (
        <Card key={r.id} style={{ gap: 6 }}>
          <T w="bold" size={15}>{fmtDateTime(r.startedAt)}</T>
          <T size={13} color={r.status === 'failed' ? C.danger : C.muted}>{STATUS[r.status] || r.status}{r.progress != null ? ` ${r.progress}%` : ''}{r.durationSec ? ` · ${dur(r.durationSec)}` : ''}{r.size ? ` · ${(r.size / 1048576).toFixed(0)} MB` : ''}</T>
          {r.error && r.status !== 'uploaded' ? <T size={12.5} color={C.danger}>{r.error}</T> : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            {r.downloadLink ? <Button small title="Unduh" icon="download-outline" onPress={() => Linking.openURL(r.downloadLink!)} /> : null}
            {r.fileLink ? <Button small variant="ghost" title="Putar" icon="play-outline" onPress={() => Linking.openURL(r.fileLink!)} /> : null}
          </View>
        </Card>
      ))}

      <T w="bold" size={16} style={{ marginTop: 10 }}>Transkrip {tr ? `(${tr.sessions.length} sesi)` : ''}</T>
      {tr && !tr.sessions.length ? <Card><Empty icon="document-text-outline" text="Belum ada transkrip. Moderator dapat mengaktifkan transkripsi dari dalam ruang meeting event." /></Card> : null}
      {(tr?.sessions || []).map(s => (
        <Card key={s.session} style={{ gap: 6 }}>
          <T w="bold" size={15}>{fmtDateTime(s.first)}</T>
          <T size={13} color={C.muted}>{s.n} kalimat{s.last > s.first ? ` · ${dur(s.last - s.first)}` : ''}</T>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <Button small title="Unduh transkrip (.txt)" icon="download-outline" loading={busy === s.session} onPress={() => shareTranscript(s)} />
          </View>
        </Card>
      ))}
      {tr?.sessions.length ? <T size={12.5} color={C.muted}>Unduhan PDF/Word tersedia di versi web: Dasbor → Meeting Saya / Event → Rekaman & Transkrip.{tr.retentionDays ? ` Transkrip otomatis dihapus setelah ${tr.retentionDays} hari.` : ''}</T> : null}
      {tr?.sessions.length ? <Button small variant="ghost" title="Buka versi web" icon="open-outline" onPress={() => Linking.openURL(`${getServer()}/dashboard#event`)} /> : null}
    </ScrollView>
  );
}
