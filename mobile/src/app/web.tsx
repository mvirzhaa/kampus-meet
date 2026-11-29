// Membuka halaman web kampus yang sudah masuk sebagai pengguna ini (serah-terima sesi satu kali, 60 detik).
// Dipakai untuk editor visual yang berat: desain poster, desain sertifikat (geser posisi teks, latar sendiri),
// dan cetak massal sertifikat — fiturnya identik dengan versi website.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { Button, T } from '@/components/ui';
import { getServer } from '@/lib/api';
import { handoffUrl } from '@/lib/eventAdmin';
import { C } from '@/lib/theme';

// Deklarasi tipe WebView tidak cocok dengan @types/react 19 → dibungkus (sama seperti Presentation.tsx)
type WebViewHandle = { reload: () => void; goBack: () => void };
const WebView = RNWebView as unknown as React.ComponentType<WebViewProps & { ref?: React.Ref<WebViewHandle> }>;

export default function WebScreen() {
  const { next, title } = useLocalSearchParams<{ next: string; title?: string }>();
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const ref = useRef<WebViewHandle>(null);

  const boot = useCallback(async () => {
    setErr(''); setUrl(null); setLoading(true);
    try { setUrl(await handoffUrl(String(next))); }
    catch (e) { setErr((e as Error).message); setLoading(false); }
  }, [next]);
  useEffect(() => { boot(); }, [boot]);

  function onMessage(ev: WebViewMessageEvent) {
    try {
      const m = JSON.parse(ev.nativeEvent.data) as { type?: string };
      if (m.type === 'saved') router.back();
    } catch { /* abaikan */ }
  }

  // Pratinjau browser (tanpa WebView native): buka di tab baru
  if (Platform.OS === 'web') {
    return (
      <View style={{ padding: 18, gap: 12 }}>
        <Stack.Screen options={{ title: title || 'Editor' }} />
        <T color={C.muted}>Editor ini terbuka di halaman web.</T>
        {url ? <Button title="Buka editor" icon="open-outline" onPress={() => Linking.openURL(url)} /> : err ? <T color={C.danger}>{err}</T> : <T color={C.muted}>Menyiapkan…</T>}
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Stack.Screen options={{ title: title || 'Editor' }} />
      {err ? (
        <View style={s.center}>
          <Ionicons name="cloud-offline-outline" size={36} color={C.muted} />
          <T color={C.muted} style={{ textAlign: 'center' }}>{err}</T>
          <Button title="Coba lagi" icon="refresh" onPress={boot} />
        </View>
      ) : url ? (
        <WebView
          ref={ref} source={{ uri: url }} originWhitelist={[getServer().replace(/\/+$/, '') + '*']}
          onMessage={onMessage} onLoadEnd={() => setLoading(false)}
          onError={() => { setLoading(false); setErr('Halaman tidak dapat dimuat. Periksa koneksi internet Anda.'); }}
          onHttpError={(e) => { if (e.nativeEvent.statusCode >= 500) setErr('Server sedang bermasalah. Coba lagi nanti.'); }}
          sharedCookiesEnabled thirdPartyCookiesEnabled javaScriptEnabled domStorageEnabled
          allowsInlineMediaPlayback setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={(r) => {
            // Tautan ke luar domain kampus dibuka di browser, bukan di dalam editor
            if (r.url.startsWith(getServer()) || r.url.startsWith('about:') || r.url.startsWith('blob:') || r.url.startsWith('data:')) return true;
            Linking.openURL(r.url).catch(() => {}); return false;
          }}
          style={{ flex: 1 }}
        />
      ) : null}
      {loading && !err ? <View style={s.loader} pointerEvents="none"><ActivityIndicator color={C.primary} size="large" /></View> : null}
      {!err && url ? (
        <Pressable style={s.reload} onPress={() => ref.current?.reload()} accessibilityLabel="Muat ulang"><Ionicons name="refresh" size={20} color="#fff" /></Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  loader: { ...StyleSheet.absoluteFill as object, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.7)' },
  reload: { position: 'absolute', right: 14, bottom: 18, width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', opacity: 0.9 },
});
