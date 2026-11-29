// Peserta & ulasan event (pemilik event / admin): daftar peserta + durasi hadir + status sertifikat,
// serta ringkasan rating, rating per narasumber, dan semua komentar peserta.
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Empty, Segmented, T } from '@/components/ui';
import { api, getServer } from '@/lib/api';
import { fmtDateTime } from '@/lib/format';
import { C } from '@/lib/theme';

type Part = { name: string; email: string; registered_at: number; attended_sec: number; first_join: number | null; last_leave: number | null; cert_code: string | null };
type Summary = { avg: number | null; count: number; dist: number[]; speakers: { name: string; avg: number | null; count: number }[] };
type Review = { name: string; email: string; rating: number; comment: string; at: number; speakers: Record<string, number> };
type Reviews = { summary: Summary; attended: number; ratings: Review[] };

const stars = (n: number) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

export default function EventPeople() {
  const { id, title, tab: t0 } = useLocalSearchParams<{ id: string; title?: string; tab?: string }>();
  const [tab, setTab] = useState<'people' | 'reviews'>(t0 === 'reviews' ? 'reviews' : 'people');
  const [people, setPeople] = useState<Part[] | null>(null);
  const [rv, setRv] = useState<Reviews | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, r] = await Promise.all([
        api<{ participants: Part[] }>('GET', `/api/events/${id}/participants`),
        api<Reviews>('GET', `/api/events/${id}/ratings`),
      ]);
      setPeople(p.participants); setRv(r);
    } catch (e) { Alert.alert('Peserta', (e as Error).message); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const certN = (people || []).filter(p => p.cert_code).length;
  const max = Math.max(1, ...(rv?.summary.dist || [0]));

  return (
    <ScrollView contentContainerStyle={{ padding: 18, gap: 12, paddingBottom: 40 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[C.primary]} />}>
      <Stack.Screen options={{ title: 'Peserta & Ulasan' }} />
      {title ? <T w="bold" size={16}>{title}</T> : null}
      <Segmented value={tab} onChange={setTab} options={[{ value: 'people', label: `Peserta${people ? ` (${people.length})` : ''}` }, { value: 'reviews', label: `Ulasan${rv ? ` (${rv.summary.count})` : ''}` }]} />

      {tab === 'people' ? (
        <>
          {people ? <T size={13.5} color={C.muted}>{people.length} peserta · {certN} sertifikat terbit.</T> : null}
          {people && !people.length ? <Card><Empty icon="people-outline" text="Belum ada peserta yang bergabung." /></Card> : null}
          {(people || []).map((p, i) => (
            <Card key={p.email + i} style={{ gap: 4 }}>
              <View style={s.rowTop}>
                <T w="bold" size={15} style={{ flex: 1 }}>{p.name}</T>
                {p.cert_code ? <Ionicons name="ribbon" size={18} color="#B7791F" /> : null}
              </View>
              <T size={13} color={C.muted}>{p.email}</T>
              <T size={13} color={C.muted}>Hadir {Math.floor(p.attended_sec / 60)} menit{p.first_join ? ` · masuk ${fmtDateTime(p.first_join)}` : ''}</T>
              {p.cert_code ? <T size={12.5} color={C.primaryDark} onPress={() => Linking.openURL(`${getServer()}/sertifikat/${p.cert_code}`)}>Sertifikat {p.cert_code}</T> : null}
            </Card>
          ))}
        </>
      ) : (
        <>
          {rv && !rv.summary.count ? <Card><Empty icon="star-outline" text="Belum ada ulasan dari peserta." /></Card> : null}
          {rv && rv.summary.count ? (
            <Card style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View style={{ alignItems: 'center' }}>
                  <T w="extrabold" size={36}>{rv.summary.avg?.toFixed(1)}</T>
                  <T color="#F5A524" size={15}>{stars(rv.summary.avg || 0)}</T>
                  <T size={12} color={C.muted}>{rv.summary.count} dari {rv.attended} peserta</T>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  {[5, 4, 3, 2, 1].map(n => (
                    <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <T size={12} color={C.muted} style={{ width: 10 }}>{n}</T>
                      <View style={s.bar}><View style={[s.fill, { width: `${(rv.summary.dist[n - 1] / max) * 100}%` }]} /></View>
                      <T size={12} color={C.muted} style={{ width: 22, textAlign: 'right' }}>{rv.summary.dist[n - 1]}</T>
                    </View>
                  ))}
                </View>
              </View>
              {rv.summary.speakers.length ? (
                <View style={{ gap: 6 }}>
                  <T w="bold" size={14}>Per narasumber</T>
                  {rv.summary.speakers.map(sp => (
                    <View key={sp.name} style={s.rowTop}>
                      <T size={14} style={{ flex: 1 }}>{sp.name}</T>
                      <T w="bold" size={14} color="#B7791F">★ {sp.avg?.toFixed(1)}</T>
                      <T size={12} color={C.muted}> ({sp.count})</T>
                    </View>
                  ))}
                </View>
              ) : null}
            </Card>
          ) : null}
          {(rv?.ratings || []).map((r, i) => (
            <Card key={r.email + i} style={{ gap: 4 }}>
              <View style={s.rowTop}>
                <T w="bold" size={14.5} style={{ flex: 1 }}>{r.name}</T>
                <T color="#F5A524" size={14}>{stars(r.rating)}</T>
              </View>
              {r.comment ? <T size={14} style={{ lineHeight: 20 }}>{r.comment}</T> : <T size={13} color={C.muted}>Tanpa komentar.</T>}
              {Object.keys(r.speakers || {}).length ? <T size={12.5} color={C.muted}>{Object.entries(r.speakers).map(([n, v]) => `${n}: ${v}★`).join(' · ')}</T> : null}
              <T size={12} color={C.muted}>{r.email} · {fmtDateTime(r.at)}</T>
            </Card>
          ))}
          <Button small variant="ghost" title="Muat ulang" icon="refresh" onPress={load} />
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bar: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#E8F1ED', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: '#F5A524' },
});
