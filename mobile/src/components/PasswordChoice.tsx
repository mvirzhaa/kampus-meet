// Pilihan password untuk meeting: pembuat ditanya dulu mau memakai password atau tidak.
// Bila ya, password diketik sendiri atau diacak (6 angka) dan selalu terlihat — tidak ada password tersembunyi.
import React from 'react';
import { View } from 'react-native';
import { Button, Field, SwitchRow, T } from '@/components/ui';
import { randomRoomPw } from '@/lib/eventAdmin';
import { C } from '@/lib/theme';

export type PwState = { on: boolean; pw: string };
export const initialPw = (): PwState => ({ on: false, pw: '' });

/** Nilai untuk body API: kata sandi bila dipakai, string kosong bila tidak. Mengembalikan null bila tidak valid. */
export function pwValue(s: PwState): string | null {
  if (!s.on) return '';
  const v = s.pw.trim();
  return v.length >= 4 ? v : null;
}
export const PW_ERROR = 'Password minimal 4 karakter. Ketuk “Acak” untuk membuat otomatis, atau matikan pilihan password.';

export function PasswordChoice({ value, onChange, dark }: { value: PwState; onChange: (v: PwState) => void; dark?: boolean }) {
  return (
    <View style={{ gap: 10 }}>
      <SwitchRow dark={dark} label="Pakai password" desc={value.on ? 'Peserta yang membuka tautan undangan tidak perlu mengetik password.' : 'Tanpa password — siapa pun yang memiliki tautan/ID bisa masuk.'}
        value={value.on} onChange={(on) => onChange({ on, pw: on && !value.pw ? randomRoomPw() : value.pw })} />
      {value.on ? (
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <Field label="Password meeting" value={value.pw} onChangeText={(pw) => onChange({ on: true, pw })} maxLength={32} autoCapitalize="none" autoCorrect={false}
              style={{ letterSpacing: 2, fontWeight: '700' }} />
          </View>
          <Button small variant="ghost" title="Acak" icon="refresh" onPress={() => onChange({ on: true, pw: randomRoomPw() })} />
        </View>
      ) : null}
      {value.on ? <T size={12.5} color={dark ? C.callMuted : C.muted}>Password bisa dilihat lagi oleh Anda di menu Info meeting.</T> : null}
    </View>
  );
}
