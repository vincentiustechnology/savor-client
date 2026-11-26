import React, { useEffect, useState, ReactNode } from 'react';
import { Text, TextProps, View, Pressable, TextInput, TextInputProps, ScrollView, ViewStyle, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C, F, rp } from './theme';
import { Food, disc } from './data';
import { useStore } from './store';

export const T = ({ w = 'r', s = 14, c = C.text, style, ...p }: TextProps & { w?: 'r' | 's' | 'b'; s?: number; c?: string }) => (
  <Text {...p} style={[{ fontFamily: F[w], fontSize: s, color: c }, style]} />
);

export const Btn = ({ label, onPress, kind = 'fill', style, disabled }: { label: string; onPress: () => void; kind?: 'fill' | 'outline' | 'danger'; style?: ViewStyle; disabled?: boolean }) => (
  <Pressable disabled={disabled} onPress={onPress} style={[{ height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : 1, backgroundColor: kind === 'outline' ? C.white : kind === 'danger' ? C.red : C.primary, borderWidth: kind === 'outline' ? 1.5 : 0, borderColor: C.primary }, style]}>
    <T w="b" c={kind === 'outline' ? C.primary : C.white}>{label}</T>
  </Pressable>
);

export const Field = ({ label, ...p }: TextInputProps & { label: string }) => (
  <View style={{ marginBottom: 14 }}>
    <T s={13} style={{ marginBottom: 6 }}>{label}</T>
    <TextInput placeholderTextColor="#98A39C" {...p} style={{ height: 50, borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 16, fontFamily: F.r, color: C.text }} />
  </View>
);

export const Chip = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
  <Pressable onPress={onPress} style={{ paddingHorizontal: 18, height: 40, borderRadius: 20, justifyContent: 'center', marginRight: 8, backgroundColor: active ? C.primary : C.white, borderWidth: 1, borderColor: active ? C.primary : C.border }}>
    <T s={13} c={active ? C.white : C.text}>{label}</T>
  </Pressable>
);

export const Logo = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="leaf-outline" size={20} color="#fff" /></View>
    <T w="b" s={22} c={C.primary}>Savor</T>
  </View>
);

export const IconBtn = ({ name, onPress }: { name: keyof typeof Ionicons.glyphMap; onPress: () => void }) => (
  <Pressable onPress={onPress} style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
    <Ionicons name={name} size={20} color={C.primary} />
  </Pressable>
);

export function Screen({ title, onBack, children, footer, scroll = true, tab = false }: { title?: string; onBack?: () => void; children: ReactNode; footer?: ReactNode; scroll?: boolean; tab?: boolean }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={tab ? ['top'] : ['top', 'bottom']}>
      {title ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16, backgroundColor: C.white, borderBottomWidth: 1, borderColor: C.border }}>
          <View style={{ width: 42 }}>{onBack ? <IconBtn name="chevron-back" onPress={onBack} /> : null}</View>
          <T w="b" s={17} c={C.dark} style={{ flex: 1, textAlign: 'center' }}>{title}</T>
          <View style={{ width: 42 }} />
        </View>
      ) : null}
      {scroll ? <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">{children}</ScrollView> : <View style={{ flex: 1, padding: 20 }}>{children}</View>}
      {footer ? <View style={{ padding: 16, backgroundColor: C.white, borderTopWidth: 1, borderColor: C.border }}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export const Thumb = ({ f, size }: { f: Food; size: number }) => (
  <View style={{ width: size, height: size, borderRadius: 16, backgroundColor: f.tint, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{ width: size * 0.72, height: size * 0.72, borderRadius: size, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.4, height: size * 0.4, borderRadius: size, backgroundColor: '#D58A32' }} />
    </View>
    <View style={{ position: 'absolute', top: 6, left: 6, backgroundColor: C.orange, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 }}>
      <T w="b" s={11} c="#fff">{disc(f)}%</T>
    </View>
  </View>
);

export const Price = ({ f, s = 16 }: { f: Food; s?: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
    <T w="b" s={s} c={C.primary}>{rp(f.price)}</T>
    <T s={s - 4} c="#98A39C" style={{ textDecorationLine: 'line-through' }}>{rp(f.old)}</T>
  </View>
);

export const FoodRow = ({ f, onPress, heart }: { f: Food; onPress: () => void; heart?: boolean }) => (
  <Pressable onPress={onPress} style={{ flexDirection: 'row', gap: 14, padding: 10, marginBottom: 12, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: C.border }}>
    <Thumb f={f} size={84} />
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <T w="b" s={16} c={C.dark}>{f.name}</T>
      <T s={12} c={C.muted} style={{ marginBottom: 6 }}>{f.shop} · 500 m</T>
      <Price f={f} />
    </View>
    {heart ? <Ionicons name="heart" size={22} color={C.primary} /> : null}
  </Pressable>
);

export const Stepper = ({ q, onChange }: { q: number; onChange: (q: number) => void }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.soft, borderRadius: 12, overflow: 'hidden' }}>
    <Pressable onPress={() => onChange(q - 1)} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}><T w="b" c={C.primary} s={18}>−</T></Pressable>
    <View style={{ width: 34, height: 36, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><T w="s">{q}</T></View>
    <Pressable onPress={() => onChange(q + 1)} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}><T w="b" c={C.primary} s={18}>+</T></Pressable>
  </View>
);

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[{ backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 14 }, style]}>{children}</View>
);

export const Empty = ({ icon, title, text, cta, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; cta?: string; onPress?: () => void }) => (
  <View style={{ alignItems: 'center', paddingTop: 70 }}>
    <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}><Ionicons name={icon} size={48} color={C.primary} /></View>
    <T w="b" s={20} c={C.dark}>{title}</T>
    <T c={C.muted} style={{ textAlign: 'center', marginVertical: 8 }}>{text}</T>
    {cta && onPress ? <Btn label={cta} onPress={onPress} style={{ alignSelf: 'stretch', marginTop: 12 }} /> : null}
  </View>
);

export const useCountdown = (sec: number) => {
  const [s, setS] = useState(sec);
  useEffect(() => { const t = setInterval(() => setS(v => (v > 0 ? v - 1 : 0)), 1000); return () => clearInterval(t); }, []);
  return s;
};
export const mmss = (s: number) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

export const online = async () => {
  try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 4000); await fetch('https://clients3.google.com/generate_204', { signal: c.signal }); clearTimeout(t); return true; } catch { return false; }
};

export function ToastHost() {
  const { toast } = useStore();
  if (!toast) return null;
  const col = { ok: [C.soft, C.primary], info: ['#EAF0FA', '#2F5D86'], err: ['#FBE9E7', '#A33A2E'], warn: ['#FEEFD9', '#8A5412'] }[toast.kind];
  return (
    <SafeAreaView pointerEvents="none" edges={['top']} style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16 }}>
      <View style={{ marginTop: 8, padding: 14, borderRadius: 16, backgroundColor: col[0], borderWidth: 1, borderColor: col[1] + '33' }}>
        <T w="b" c={col[1]}>{toast.title}</T><T s={13} c={col[1]}>{toast.msg}</T>
      </View>
    </SafeAreaView>
  );
}

export const Sheet = ({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) => (
  <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
    <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(20,40,30,0.55)', justifyContent: 'flex-end' }}>
      <View onStartShouldSetResponder={() => true} style={{ backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, maxHeight: '90%' }}>{children}</View>
    </Pressable>
  </Modal>
);

export const Skel = ({ h, w = '100%' }: { h: number; w?: number | `${number}%` }) => <View style={{ height: h, width: w, borderRadius: 12, backgroundColor: '#E1E8E2', marginBottom: 10 }} />;

export const ListRow = ({ icon, label, onPress, danger }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; danger?: boolean }) => (
  <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 }}>
    <Ionicons name={icon} size={22} color={danger ? C.red : C.primary} />
    <T w="s" c={danger ? C.red : C.text} style={{ flex: 1 }}>{label}</T>
    {danger ? null : <Ionicons name="chevron-forward" size={18} color={C.muted} />}
  </Pressable>
);

export const Steps = ({ step }: { step: 1 | 2 | 3 }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
    {['Keranjang', 'Checkout', 'Konfirmasi'].map((l, i) => (
      <React.Fragment key={l}>
        {i > 0 ? <View style={{ flex: 1, height: 3, backgroundColor: i < step ? C.primary : '#E1E8E2', marginBottom: 18 }} /> : null}
        <View style={{ alignItems: 'center', width: 64 }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i < step ? C.primary : '#E1E8E2', alignItems: 'center', justifyContent: 'center' }}><T w="b" s={13} c="#fff">{i + 1 < step || (i + 1 === step && step === 3) ? '✓' : i + 1}</T></View>
          <T s={11} c={i < step ? C.dark : C.muted} w="s">{l}</T>
        </View>
      </React.Fragment>
    ))}
  </View>
);
