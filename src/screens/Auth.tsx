import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { C, F } from '../theme';
import { T, Btn, Field, Screen, Logo, Card, useCountdown, mmss } from '../ui';
import { getBase, setBase, ping } from '../api';
import { useStore } from '../store';

export function Splash({ navigation }: any) {
  const { restoreSession, showToast } = useStore();
  useEffect(() => {
    let alive = true;
    (async () => {
      const [r] = await Promise.all([restoreSession(), new Promise(res => setTimeout(res, 1200))]);
      if (!alive) return;
      if (r === 'offline') showToast('Server tidak terjangkau', 'Periksa alamat server lewat tautan di halaman masuk.', 'warn');
      navigation.replace(r === 'ok' ? 'Main' : r === 'consent' ? 'Consent' : r === 'offline' ? 'Auth' : 'Onboarding');
    })();
    return () => { alive = false; };
  }, []);
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Logo />
        <T w="b" s={18} c={C.dark} style={{ textAlign: 'center', marginTop: 24 }}>{'Selamatkan makanan,\nhemat lebih banyak.'}</T>
      </View>
      <T c={C.muted} style={{ textAlign: 'center' }}>Makanan baik. Dampak baik.</T>
    </Screen>
  );
}

const SLIDES = [
  { icon: 'fast-food-outline', title: 'Selamatkan makanan,\nkurangi pemborosan', text: 'Nikmati makanan layak konsumsi dari penjual lokal dengan harga lebih hemat.' },
  { icon: 'location-outline', title: 'Temukan yang enak\ndi dekatmu', text: 'Pilih lokasi, temukan makanan favorit, lalu pesan sebelum kehabisan.' },
  { icon: 'qr-code-outline', title: 'Ambil pesanan,\nnikmati kebaikannya', text: 'Datang sesuai jadwal dan tunjukkan kode pengambilan. Mudah, hemat, berdampak.' },
] as const;

export function Onboarding({ navigation }: any) {
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  const go = () => navigation.replace('Auth');
  return (
    <Screen scroll={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Logo /><Pressable onPress={go}><T w="b" c={C.primary}>Lewati</T></Pressable>
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ height: 280, borderRadius: 32, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={s.icon} size={110} color={C.primary} /></View>
        <T w="b" s={26} c={C.dark} style={{ textAlign: 'center', marginTop: 28 }}>{s.title}</T>
        <T c={C.muted} style={{ textAlign: 'center', marginTop: 12 }}>{s.text}</T>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 20 }}>
          {SLIDES.map((_, k) => <View key={k} style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? C.primary : '#D5DED8' }} />)}
        </View>
        <Btn label={last ? 'Mulai Sekarang' : 'Lanjut'} onPress={() => (last ? go() : setI(i + 1))} />
        {last ? <Pressable onPress={go} style={{ marginTop: 16 }}><T w="b" c={C.primary} style={{ textAlign: 'center' }}>Sudah punya akun? Masuk</T></Pressable> : null}
      </View>
    </Screen>
  );
}

export function AuthScreen({ navigation }: any) {
  const { login, register, showToast } = useStore();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState(''); const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [pw2, setPw2] = useState('');
  const [remember, setRemember] = useState(false); const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false); const [age, setAge] = useState(false);
  const submit = async () => {
    if (busy) return;
    if (!email.includes('@') || pw.length < 8) return showToast('Data belum lengkap', 'Isi email yang valid dan kata sandi minimal 8 karakter.', 'warn');
    if (mode === 'up' && (!name.trim() || pw !== pw2)) return showToast('Data belum sesuai', 'Isi nama lengkap dan pastikan konfirmasi kata sandi sama.', 'warn');
    if (mode === 'up' && (!/[A-Za-z]/.test(pw) || !/\d/.test(pw))) return showToast('Kata sandi belum kuat', 'Gunakan kombinasi huruf dan angka.', 'warn');
    if (mode === 'up' && !(agree && age)) return showToast('Persetujuan diperlukan', 'Setujui Syarat dan Kebijakan Privasi, serta konfirmasi usia 18 tahun ke atas.', 'warn');
    setBusy(true);
    const res = mode === 'in' ? await login(email.trim(), pw) : await register({ name: name.trim(), phone, email: email.trim(), password: pw, consent: { terms: true, privacy: true, age18: true } });
    setBusy(false);
    if (res) navigation.reset({ index: 0, routes: [{ name: res === 'consent' ? 'Consent' : 'Location' }] });
  };
  return (
    <Screen>
      <View style={{ alignItems: 'center', marginBottom: 16 }}><Logo /><T c={C.muted} style={{ marginTop: 10 }}>Selamatkan makanan, hemat lebih banyak.</T></View>
      <View style={{ flexDirection: 'row', backgroundColor: C.soft, borderRadius: 18, padding: 6, marginBottom: 22 }}>
        {(['in', 'up'] as const).map(m => (
          <Pressable key={m} onPress={() => setMode(m)} style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: mode === m ? C.primary : 'transparent' }}>
            <T w="b" c={mode === m ? '#fff' : C.primary}>{m === 'in' ? 'Masuk' : 'Daftar'}</T>
          </Pressable>
        ))}
      </View>
      <T w="b" s={22} c={C.dark}>{mode === 'in' ? 'Selamat datang kembali' : 'Buat akun baru'}</T>
      <T c={C.muted} style={{ marginBottom: 18 }}>{mode === 'in' ? 'Masuk ke akun Savor kamu' : 'Gabung dan mulai selamatkan makanan'}</T>
      {mode === 'up' ? <><Field label="Nama lengkap" placeholder="Nama kamu" value={name} onChangeText={setName} /><Field label="No. HP" placeholder="08xx xxxx xxxx" keyboardType="phone-pad" value={phone} onChangeText={setPhone} /></> : null}
      <Field label="Email" placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <Field label="Kata sandi" placeholder="••••••••" secureTextEntry value={pw} onChangeText={setPw} />
      {mode === 'up' ? <Field label="Konfirmasi kata sandi" placeholder="••••••••" secureTextEntry value={pw2} onChangeText={setPw2} /> : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 }}>
          <Pressable onPress={() => setRemember(!remember)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Ionicons name={remember ? 'checkbox' : 'square-outline'} size={20} color={C.primary} /><T s={13}>Ingat saya</T></Pressable>
          <Pressable onPress={() => navigation.navigate('Forgot')}><T w="b" s={13} c={C.primary}>Lupa kata sandi?</T></Pressable>
        </View>
      )}
      {mode === 'up' ? <>
        <Pressable onPress={() => setAgree(!agree)} style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}><Ionicons name={agree ? 'checkbox' : 'square-outline'} size={22} color={C.primary} />
          <T s={13} style={{ flex: 1 }}>Saya menyetujui <T w="b" s={13} c={C.primary} onPress={() => navigation.navigate('Terms')}>Syarat dan Ketentuan</T> serta <T w="b" s={13} c={C.primary} onPress={() => navigation.navigate('Privacy')}>Kebijakan Privasi</T> Savor, termasuk pemrosesan data pribadi saya untuk layanan ini.</T></Pressable>
        <Pressable onPress={() => setAge(!age)} style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}><Ionicons name={age ? 'checkbox' : 'square-outline'} size={22} color={C.primary} /><T s={13} style={{ flex: 1 }}>Saya berusia 18 tahun ke atas.</T></Pressable>
      </> : null}
      <Btn label={busy ? 'Memproses…' : mode === 'in' ? 'Masuk' : 'Buat Akun'} onPress={submit} />
      {mode === 'in' ? <>
        <T c={C.muted} style={{ textAlign: 'center', marginVertical: 14 }}>atau</T>
        <Btn kind="outline" label="Lanjutkan dengan Google" onPress={() => Alert.alert('Segera hadir', 'Login Google butuh konfigurasi akun Google. Belum dipasang.')} />
      </> : null}
      <Pressable onPress={() => navigation.navigate('Server')} style={{ marginTop: 22 }}><T s={12} c={C.muted} style={{ textAlign: 'center' }}>Atur alamat server (developer)</T></Pressable>
    </Screen>
  );
}

export function ServerScreen({ navigation }: any) {
  const { showToast } = useStore();
  const [url, setUrl] = useState(getBase());
  const test = async () => { try { await ping(url); showToast('Terhubung', 'Server Savor merespons dengan baik.'); } catch { showToast('Gagal terhubung', 'Server tidak merespons di alamat ini.', 'err'); } };
  const save = async () => { await setBase(url); showToast('Tersimpan', 'Alamat server diperbarui.'); navigation.goBack(); };
  return (
    <Screen title="Alamat server" onBack={() => navigation.goBack()}>
      <T w="b" s={22} c={C.dark} style={{ marginBottom: 6 }}>Alamat backend</T>
      <T c={C.muted} style={{ marginBottom: 14 }}>Isi alamat tempat backend Savor berjalan (port 3000 secara bawaan).</T>
      <Field label="URL server" value={url} onChangeText={setUrl} autoCapitalize="none" keyboardType="url" placeholder="http://192.168.1.10:3000" />
      <Btn kind="outline" label="Tes Koneksi" onPress={test} />
      <Btn label="Simpan" onPress={save} style={{ marginTop: 10 }} />
      <Card style={{ marginTop: 18 }}>
        <T w="b" c={C.dark}>Pilih sesuai cara menyambung</T>
        <T s={13} c={C.muted} style={{ marginTop: 6 }}>{'• Wi-Fi sama dengan laptop: http://<IP-laptop>:3000 (cek dengan ipconfig).\n• Kabel USB: jalankan "adb reverse tcp:3000 tcp:3000" di laptop, lalu pakai http://localhost:3000.\n• Tanpa jaringan yang sama: buat tunnel untuk port 3000 dan pakai alamat https-nya.'}</T>
      </Card>
    </Screen>
  );
}

export function Forgot({ navigation }: any) {
  const { requestOtp, showToast } = useStore();
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!email.includes('@')) return showToast('Email tidak valid', 'Masukkan alamat email yang benar.', 'warn');
    setBusy(true); const r = await requestOtp(email.trim()); setBusy(false);
    if (r) navigation.navigate('Otp', { email: email.trim(), devCode: r.devCode });
  };
  return (
    <Screen title="Lupa kata sandi" onBack={() => navigation.goBack()}>
      <T w="b" s={26} c={C.dark} style={{ marginVertical: 16 }}>Lupa kata sandi?</T>
      <T c={C.muted} style={{ marginBottom: 20 }}>Masukkan email yang terdaftar untuk menerima kode verifikasi.</T>
      <Field label="Email terdaftar" placeholder="nama@email.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Btn label={busy ? 'Mengirim…' : 'Kirim Kode OTP'} onPress={send} />
      <Btn kind="outline" label="Kembali ke Masuk" onPress={() => navigation.goBack()} style={{ marginTop: 12 }} />
    </Screen>
  );
}

export function Otp({ navigation, route }: any) {
  const { verifyOtp, requestOtp } = useStore();
  const { email, devCode } = route.params;
  const [code, setCode] = useState(''); const [busy, setBusy] = useState(false);
  const left = useCountdown(45);
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const verify = async () => {
    if (code.length !== 6) return;
    setBusy(true); const tok = await verifyOtp(email, code); setBusy(false);
    if (tok) navigation.navigate('NewPass', { resetToken: tok });
  };
  const resend = async () => { const r = await requestOtp(email); if (r) navigation.replace('Otp', { email, devCode: r.devCode }); };
  return (
    <Screen title="Verifikasi OTP" onBack={() => navigation.goBack()}>
      <T w="b" s={26} c={C.dark} style={{ marginVertical: 16 }}>Cek email kamu</T>
      <T c={C.muted} style={{ marginBottom: 20 }}>Masukkan 6 digit kode yang dikirim ke {email}. Kode berlaku selama 5 menit.</T>
      <Pressable onPress={() => ref.current?.focus()} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 }}>
        {[0, 1, 2, 3, 4, 5].map(k => (
          <View key={k} style={{ width: 48, height: 58, borderRadius: 14, borderWidth: 1.5, borderColor: C.primary, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><T w="b" s={22} c={C.dark}>{code[k] ?? ''}</T></View>
        ))}
        <TextInput ref={ref} value={code} onChangeText={t => setCode(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoFocus style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%' }} />
      </Pressable>
      {left > 0 ? <T w="b" s={13} c={C.primary} style={{ marginBottom: 18 }}>Kirim ulang kode dalam {mmss(left)}</T> : <Pressable onPress={resend} style={{ marginBottom: 18 }}><T w="b" s={13} c={C.primary}>Kirim ulang kode</T></Pressable>}
      <Btn label={busy ? 'Memeriksa…' : 'Verifikasi Kode'} onPress={verify} />
      <Btn kind="outline" label="Ubah Alamat Email" onPress={() => navigation.goBack()} style={{ marginTop: 12 }} />
      {devCode ? <Card style={{ marginTop: 16, backgroundColor: C.orangeSoft }}><T s={12} c="#8A5412">Mode development: belum ada pengiriman email, jadi kode ditampilkan di sini → <T w="b" s={12} c="#8A5412">{devCode}</T></T></Card> : null}
    </Screen>
  );
}

export function NewPass({ navigation, route }: any) {
  const { showToast, resetPassword, changePassword } = useStore();
  const fromProfile = !!route.params?.fromProfile;
  const [cur, setCur] = useState('');
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [busy, setBusy] = useState(false);
  const rules = [['Minimal 8 karakter', a.length >= 8], ['Huruf besar dan huruf kecil', /[a-z]/.test(a) && /[A-Z]/.test(a)], ['Sedikitnya satu angka', /\d/.test(a)]] as const;
  const ok = rules.every(r => r[1]) && a === b;
  const save = async () => {
    if (!ok || (fromProfile && !cur)) return showToast('Belum memenuhi syarat', fromProfile && !cur ? 'Isi kata sandi saat ini.' : 'Lengkapi semua syarat dan samakan konfirmasi.', 'warn');
    setBusy(true);
    const done = fromProfile ? await changePassword(cur, a) : await resetPassword(route.params.resetToken, a);
    setBusy(false);
    if (!done) return;
    showToast('Kata sandi diperbarui', fromProfile ? 'Perangkat lain otomatis keluar dari akunmu.' : 'Masuk kembali dengan kata sandi baru.');
    if (fromProfile) navigation.goBack(); else navigation.popToTop();
  };
  return (
    <Screen title="Kata sandi baru" onBack={() => navigation.goBack()}>
      <T w="b" s={26} c={C.dark} style={{ marginVertical: 16 }}>Buat kata sandi baru</T>
      {fromProfile ? <Field label="Kata sandi saat ini" secureTextEntry value={cur} onChangeText={setCur} /> : null}
      <Field label="Kata sandi baru" secureTextEntry value={a} onChangeText={setA} />
      <Field label="Konfirmasi kata sandi" secureTextEntry value={b} onChangeText={setB} />
      <View style={{ backgroundColor: C.soft, padding: 14, borderRadius: 12, marginBottom: 18, gap: 6 }}>
        {rules.map(([t, v]) => <T key={t} s={13} c={v ? C.primary : C.muted}>{v ? '✓' : '○'} {t}</T>)}
      </View>
      <Btn label={busy ? 'Menyimpan…' : 'Simpan Kata Sandi'} onPress={save} />
    </Screen>
  );
}

export function LocationScreen({ navigation }: any) {
  const enter = () => navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  const ask = async () => { try { await Location.requestForegroundPermissionsAsync(); } catch {} enter(); };
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="location" size={56} color="#fff" /></View>
        </View>
        <T w="b" s={26} c={C.dark} style={{ textAlign: 'center', marginTop: 28 }}>{'Temukan makanan di\ndekatmu'}</T>
        <T c={C.muted} style={{ textAlign: 'center', marginVertical: 12 }}>Izinkan Savor mengakses lokasimu untuk menampilkan makanan diskon dari penjual terdekat.</T>
        <Btn label="Izinkan Akses Lokasi" onPress={ask} style={{ alignSelf: 'stretch' }} />
        <Btn kind="outline" label="Masukkan Alamat Manual" onPress={() => navigation.navigate('PickLocation')} style={{ alignSelf: 'stretch', marginTop: 12 }} />
        <T c={C.muted} s={12} style={{ textAlign: 'center', marginTop: 14 }}>Lokasimu hanya dipakai untuk mencari makanan terdekat.</T>
      </View>
    </Screen>
  );
}

const CONSENT_LABEL: Record<string, string> = { terms: 'Syarat dan Ketentuan', privacy: 'Kebijakan Privasi', age18: 'Saya berusia 18 tahun ke atas' };
/** Ditampilkan saat versi Syarat/Kebijakan Privasi berubah atau akun lama belum punya catatan persetujuan. */
export function ConsentScreen({ navigation }: any) {
  const { legalRequired, acceptConsents, logout } = useStore();
  const [on, setOn] = useState<Record<string, boolean>>({});
  const all = legalRequired.every(k => on[k]);
  const go = async () => { if (await acceptConsents(on)) navigation.reset({ index: 0, routes: [{ name: 'Main' }] }); };
  return (
    <Screen>
      <T w="b" s={24} c={C.dark} style={{ marginTop: 10 }}>Perbarui persetujuan</T>
      <T c={C.muted} style={{ marginVertical: 10 }}>Kami memperbarui cara kami melindungi dan memproses data pribadimu. Baca dan setujui untuk melanjutkan memakai Savor.</T>
      {legalRequired.map(k => (
        <Pressable key={k} onPress={() => setOn(o => ({ ...o, [k]: !o[k] }))} style={{ flexDirection: 'row', gap: 10, marginBottom: 12, alignItems: 'center' }}>
          <Ionicons name={on[k] ? 'checkbox' : 'square-outline'} size={24} color={C.primary} />
          <T style={{ flex: 1 }}>{CONSENT_LABEL[k] ?? k}</T>
          {k === 'terms' || k === 'privacy' ? <Pressable onPress={() => navigation.navigate(k === 'terms' ? 'Terms' : 'Privacy')}><T w="b" s={13} c={C.primary}>Baca</T></Pressable> : null}
        </Pressable>))}
      <Btn label="Setuju dan lanjutkan" onPress={go} disabled={!all} style={{ marginTop: 10 }} />
      <Btn kind="outline" label="Keluar" onPress={async () => { await logout(); navigation.reset({ index: 0, routes: [{ name: 'Auth' }] }); }} />
    </Screen>
  );
}
