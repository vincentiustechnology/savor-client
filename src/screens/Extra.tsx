import React, { useEffect, useState } from 'react';
import { View, Pressable, Modal, Alert, TextInput, ActivityIndicator, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { C, F, rp } from '../theme';
import { byId, rating } from '../data';
import { api, ApiError } from '../api';
import { T, Btn, Field, Chip, Logo, IconBtn, Screen, Card, Empty, FoodRow, Sheet, ListRow, online } from '../ui';
import { useStore, Address } from '../store';

const inputBox = { borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, padding: 14, fontFamily: F.r, color: C.text, textAlignVertical: 'top' as const };
const Pill = ({ children, bg = C.soft, c = C.primary }: { children: string; bg?: string; c?: string }) => (
  <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T w="b" s={12} c={c}>{children}</T></View>
);

export const confirmLogout = (navigation: any, logout: () => Promise<void>) =>
  Alert.alert('Keluar dari akun?', 'Kamu perlu masuk kembali untuk melihat pesanan, alamat, dan makanan favoritmu.', [
    { text: 'Tetap di Savor', style: 'cancel' },
    { text: 'Ya, Keluar', style: 'destructive', onPress: async () => { await logout(); (navigation.getParent() ?? navigation).reset({ index: 0, routes: [{ name: 'Auth' }] }); } },
  ]);

/* ---------- Top bar + menu samping ---------- */
export function TopBar({ navigation }: any) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useStore();
  const tab = (s: string) => { setOpen(false); navigation.navigate('Main', { screen: s }); };
  const page = (r: string) => { setOpen(false); navigation.navigate(r); };
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
      <Logo />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <IconBtn name="notifications-outline" onPress={() => navigation.navigate('Notifications')} />
        <IconBtn name="menu" onPress={() => setOpen(true)} />
      </View>
      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={{ width: 290, backgroundColor: C.white, borderTopRightRadius: 28, borderBottomRightRadius: 28, padding: 20, paddingTop: 50 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}><Logo /><IconBtn name="close" onPress={() => setOpen(false)} /></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.soft, borderRadius: 18, padding: 14, marginBottom: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#2E8B57', alignItems: 'center', justifyContent: 'center' }}><T w="b" s={18} c="#fff">{(user?.name ?? 'S')[0].toUpperCase()}</T></View>
              <View style={{ flex: 1 }}><T w="b" numberOfLines={1}>{user?.name}</T><T s={12} c={C.muted} numberOfLines={1}>{user?.email}</T></View>
            </View>
            <ListRow icon="home-outline" label="Beranda" onPress={() => tab('Beranda')} />
            <ListRow icon="search-outline" label="Katalog" onPress={() => tab('Katalog')} />
            <ListRow icon="receipt-outline" label="Pesanan Saya" onPress={() => tab('Pesanan')} />
            <ListRow icon="heart-outline" label="Favorit" onPress={() => page('Favorites')} />
            <ListRow icon="notifications-outline" label="Notifikasi" onPress={() => page('Notifications')} />
            <ListRow icon="help-circle-outline" label="Bantuan" onPress={() => page('Help')} />
            <ListRow icon="leaf-outline" label="Tentang Savor" onPress={() => page('About')} />
            <View style={{ flex: 1 }} />
            <View style={{ height: 1, backgroundColor: C.border }} />
            <ListRow icon="log-out-outline" label="Keluar" danger onPress={() => { setOpen(false); confirmLogout(navigation, logout); }} />
          </View>
          <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(20,40,30,0.55)' }} />
        </View>
      </Modal>
    </View>
  );
}

/* ---------- Filter & urutkan ---------- */
export type Filters = { sort: string; radius: number; cat: string; minDisc: number };
export const DEFAULT_FILTERS: Filters = { sort: 'Terdekat', radius: 2, cat: 'Semua', minDisc: 0 };
export function FilterSheet({ visible, value, onApply, onClose }: { visible: boolean; value: Filters; onApply: (f: Filters) => void; onClose: () => void }) {
  const [f, setF] = useState(value);
  React.useEffect(() => { if (visible) setF(value); }, [visible]);
  const Group = ({ title, right }: { title: string; right?: string }) => <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginBottom: 8 }}><T w="b" s={16} c={C.dark}>{title}</T>{right ? <T w="b" c={C.primary}>{right}</T> : null}</View>;
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T w="b" s={22} c={C.dark}>Filter & Urutkan</T><Pressable onPress={onClose}><Ionicons name="close" size={24} color={C.muted} /></Pressable></View>
      <Group title="Urutkan" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>{['Terdekat', 'Diskon terbesar', 'Harga terendah', 'Rating'].map(s => <Chip key={s} label={s} active={f.sort === s} onPress={() => setF({ ...f, sort: s })} />)}</View>
      <Group title="Radius" right={`${f.radius < 1 ? '500 m' : f.radius + ' km'}`} />
      <View style={{ flexDirection: 'row' }}>{[[0.5, '500 m'], [1, '1 km'], [2, '2 km'], [5, '5 km']].map(([v, l]) => <Chip key={l} label={String(l)} active={f.radius === v} onPress={() => setF({ ...f, radius: v as number })} />)}</View>
      <Group title="Kategori" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>{['Semua', 'Nasi', 'Roti', 'Snack', 'Minuman'].map(c => <Chip key={c} label={c} active={f.cat === c} onPress={() => setF({ ...f, cat: c })} />)}</View>
      <Group title="Diskon minimal" />
      <View style={{ flexDirection: 'row' }}>{[30, 50, 70].map(d => <Chip key={d} label={d + '%'} active={f.minDisc === d} onPress={() => setF({ ...f, minDisc: f.minDisc === d ? 0 : d })} />)}</View>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
        <Btn kind="outline" label="Reset" style={{ flex: 1 }} onPress={() => setF(DEFAULT_FILTERS)} />
        <Btn label="Terapkan Filter" style={{ flex: 1.4 }} onPress={() => onApply(f)} />
      </View>
    </Sheet>
  );
}

/* ---------- Habis ---------- */
export function SoldOut({ visible, name, shop, onClose, onSimilar }: { visible: boolean; name: string; shop: string; onClose: () => void; onSimilar: () => void }) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(20,40,30,0.55)', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: C.white, borderRadius: 28, padding: 24, alignItems: 'center' }}>
          <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: C.orangeSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="close" size={36} color="#C26A12" /></View>
          <T w="b" s={20} c={C.dark} style={{ marginTop: 14 }}>Yah, makanan sudah habis</T>
          <T c={C.muted} style={{ textAlign: 'center', marginVertical: 8 }}>{name} dari {shop} baru saja terjual habis. Lihat makanan serupa di sekitarmu.</T>
          <Btn label="Cari Makanan Serupa" onPress={onSimilar} style={{ alignSelf: 'stretch' }} />
          <Btn kind="outline" label="Tutup" onPress={onClose} style={{ alignSelf: 'stretch', marginTop: 10 }} />
        </View>
      </View>
    </Modal>
  );
}

/* ---------- Notifikasi ---------- */
const NOTIFS = [
  { k: 'Pesanan', i: 'checkmark', t: 'Pesanan siap diambil', m: 'Pesanan #FX-0042 sudah siap di Warung Edo. Ambil sebelum 21:00.', w: '5 menit lalu', u: true },
  { k: 'Pesanan', i: 'card-outline', t: 'Pembayaran berhasil', m: 'Pembayaran Rp 40.000 untuk pesanan #FX-0042 sudah diterima.', w: '1 jam lalu', u: true },
  { k: 'Promo', i: 'pricetag-outline', t: 'Diskon 50% malam ini', m: 'Paket Roti dari Toko Roti Sari kini Rp 20.000. Stok terbatas!', w: '2 jam lalu' },
  { k: 'Promo', i: 'location-outline', t: 'Makanan baru di dekatmu', m: '3 makanan diskon baru tersedia dalam radius 1 km.', w: 'Kemarin' },
  { k: 'Pesanan', i: 'star-outline', t: 'Bagaimana pesananmu?', m: 'Beri ulasan untuk Nasi + Ayam dari Warung Edo.', w: 'Kemarin' },
] as const;
export function Notifications({ navigation }: any) {
  const [tab, setTab] = useState('Semua');
  return (
    <Screen title="Notifikasi" onBack={() => navigation.goBack()}>
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>{['Semua', 'Pesanan', 'Promo'].map(t => <Chip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />)}</View>
      {NOTIFS.filter(n => tab === 'Semua' || n.k === tab).map(n => (
        <View key={n.t} style={{ flexDirection: 'row', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.border }}>
          <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: n.k === 'Promo' ? C.orangeSoft : C.soft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={n.i as any} size={22} color={n.k === 'Promo' ? '#C26A12' : C.primary} /></View>
          <View style={{ flex: 1 }}><T w="b">{n.t}</T><T s={13} c={C.muted}>{n.m}</T><T s={12} c="#98A39C">{n.w}</T></View>
          {'u' in n && n.u ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: C.orange, marginTop: 6 }} /> : null}
        </View>))}
    </Screen>
  );
}

/* ---------- Favorit ---------- */
export function Favorites({ navigation }: any) {
  const { favs } = useStore();
  return (
    <Screen title="Favorit" onBack={() => navigation.goBack()}>
      {favs.length === 0 ? <Empty icon="heart-outline" title="Belum ada makanan favorit" text="Simpan makanan yang kamu suka agar mudah ditemukan kembali." cta="Jelajahi Makanan" onPress={() => navigation.navigate('Main', { screen: 'Katalog' })} /> : <>
        <T w="b" s={24} c={C.dark}>Makanan favoritmu</T>
        <T c={C.muted} style={{ marginBottom: 14 }}>{favs.length} makanan disimpan. Stok dan harga dapat berubah sewaktu-waktu.</T>
        {favs.map(id => <FoodRow key={id} f={byId(id)} heart onPress={() => navigation.navigate('FoodDetail', { id })} />)}
        <Btn kind="outline" label="Jelajahi Makanan Lain" onPress={() => navigation.navigate('Main', { screen: 'Katalog' })} />
      </>}
    </Screen>
  );
}

/* ---------- Bantuan ---------- */
const FAQ = [
  { cat: 'Pemesanan', q: 'Bagaimana cara memesan?', s: 'Pilih makanan hingga checkout.', intro: 'Pesan makanan dalam beberapa langkah singkat.', steps: [['Pilih makanan', 'Buka Katalog dan pilih makanan yang kamu mau.'], ['Masukkan ke keranjang', 'Atur jumlah porsi lalu tekan + Keranjang.'], ['Checkout', 'Isi data penerima, pilih waktu ambil dan metode pembayaran.'], ['Bayar', 'Selesaikan pembayaran sebelum batas waktu habis.']], tip: ['Makanan hampir habis?', 'Stok terbatas, jadi selesaikan pesanan secepatnya.'] },
  { cat: 'Pemesanan & pengambilan', q: 'Bagaimana mengambil pesanan?', s: 'Jadwal, lokasi, dan kode pengambilan.', intro: 'Pesanan Savor diambil langsung di toko. Ikuti langkah berikut saat statusnya siap diambil.', steps: [['Periksa jadwal', 'Buka Pesanan dan lihat waktu serta alamat pengambilan yang dipilih.'], ['Datang ke toko', 'Ambil pesanan dalam rentang waktu yang tercantum.'], ['Tunjukkan kode', 'Buka Kode Pengambilan dan tunjukkan QR atau PIN kepada penjual.'], ['Periksa pesanan', 'Pastikan makanan sesuai sebelum menyelesaikan pengambilan.']], tip: ['Tidak bisa datang tepat waktu?', 'Hubungi penjual melalui detail pesanan untuk mengecek pilihan yang tersedia.'] },
  { cat: 'Pembatalan', q: 'Bisakah pesanan dibatalkan?', s: 'Periksa status dan opsi pembatalan.', intro: 'Pembatalan bergantung pada status pesanan.', steps: [['Buka Pesanan', 'Pilih pesanan yang ingin dibatalkan.'], ['Periksa status', 'Pesanan yang belum dibayar bisa dibatalkan langsung.'], ['Pilih alasan', 'Tekan Batalkan Pesanan lalu pilih alasan.'], ['Sudah membayar?', 'Ajukan bantuan agar pilihan penyelesaian dapat ditinjau.']], tip: ['Perlu diingat', 'Pesanan yang dibatalkan tidak dapat dipulihkan.'] },
  { cat: 'Komplain', q: 'Makanan tidak sesuai, bagaimana?', s: 'Kirim komplain beserta bukti.', intro: 'Jika pesananmu bermasalah, kirim komplain dari pesanan yang sudah selesai.', steps: [['Buka pesanan selesai', 'Pilih pesanan lalu tekan Ajukan Komplain.'], ['Pilih jenis kendala', 'Ceritakan masalahnya dengan jelas.'], ['Sertakan bukti', 'Foto membantu tim meninjau lebih cepat.'], ['Pantau laporan', 'Hasil peninjauan dikirim lewat email.']], tip: ['Jangan unggah data pribadi', 'Hindari bukti pembayaran yang menampilkan data lengkap.'] },
];
export function Help({ navigation }: any) {
  const { complaints, showToast } = useStore();
  const [q, setQ] = useState('');
  const list = FAQ.map((f, i) => ({ ...f, i })).filter(f => f.q.toLowerCase().includes(q.toLowerCase()));
  const check = async () => ((await online()) ? showToast('Koneksi normal', 'Internetmu tersambung.', 'info') : navigation.navigate('Offline'));
  return (
    <Screen title="Bantuan dan FAQ" onBack={() => navigation.goBack()}>
      <T w="b" s={24} c={C.dark} style={{ marginBottom: 12 }}>Ada yang bisa dibantu?</T>
      <TextInput value={q} onChangeText={setQ} placeholder="Cari pertanyaan atau kendala…" placeholderTextColor="#98A39C" style={[inputBox, { marginBottom: 16, textAlignVertical: 'center' }]} />
      <T w="b" s={17} c={C.dark} style={{ marginBottom: 8 }}>Pertanyaan populer</T>
      {list.map(f => (
        <Pressable key={f.q} onPress={() => navigation.navigate('HelpDetail', { i: f.i })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><T w="b" c={C.dark}>{f.q}</T><T s={13} c={C.muted}>{f.s}</T></View><Ionicons name="chevron-forward" size={20} color={C.primary} /></Card>
        </Pressable>))}
      {complaints.map(c => <Card key={c.id} style={{ backgroundColor: C.soft }}><T w="b" c={C.dark}>Laporanmu · {c.id}</T><T s={13} c={C.muted}>Menunggu peninjauan</T><T s={13} c={C.muted}>{c.type}</T></Card>)}
      <Btn label="Hubungi Tim Savor" onPress={() => Alert.alert('Segera hadir', 'Kontak tim Savor belum tersambung di versi demo.')} />
      <Btn kind="outline" label="Periksa Koneksi" onPress={check} style={{ marginTop: 10 }} />
    </Screen>
  );
}
export function HelpDetail({ navigation, route }: any) {
  const f = FAQ[route.params.i];
  return (
    <Screen title="Detail bantuan" onBack={() => navigation.goBack()}>
      <T w="b" s={13} c={C.primary}>{f.cat}</T>
      <T w="b" s={26} c={C.dark} style={{ marginVertical: 8 }}>{f.q}</T>
      <T c={C.muted} style={{ marginBottom: 12 }}>{f.intro}</T>
      {f.steps.map(([h, b], k) => <View key={h} style={{ marginBottom: 10 }}><T w="b" c={C.dark}>{k + 1}. {h}</T><T c={C.muted}>{b}</T></View>)}
      <Card style={{ backgroundColor: C.cream }}><T w="b" c={C.dark}>{f.tip[0]}</T><T s={13} c={C.muted}>{f.tip[1]}</T></Card>
      <T w="b" c={C.dark} style={{ marginVertical: 8 }}>Apakah jawaban ini membantu?</T>
      <Btn kind="outline" label="Ya, Membantu" onPress={() => navigation.goBack()} />
      <Btn label="Masih Butuh Bantuan" onPress={() => Alert.alert('Segera hadir', 'Kontak tim Savor belum tersambung di versi demo.')} style={{ marginTop: 10 }} />
    </Screen>
  );
}

export function Offline({ navigation }: any) {
  const { showToast } = useStore();
  const retry = async () => { if (await online()) navigation.goBack(); else showToast('Masih offline', 'Periksa koneksimu, lalu coba lagi.', 'err'); };
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: C.orangeSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="cloud-offline-outline" size={52} color="#C26A12" /></View>
        <T w="b" s={22} c={C.dark} style={{ marginTop: 20 }}>Tidak ada koneksi internet</T>
        <T c={C.muted} style={{ textAlign: 'center', marginVertical: 8 }}>Periksa koneksi Wi-Fi atau data selulermu, lalu coba lagi.</T>
        <Btn label="Coba Lagi" onPress={retry} style={{ alignSelf: 'stretch', marginTop: 10 }} />
        <Btn kind="outline" label="Atur Alamat Server" onPress={() => navigation.navigate('Server')} style={{ alignSelf: 'stretch', marginTop: 10 }} />
      </View>
    </Screen>
  );
}

/* ---------- Tentang, Syarat, Privasi ---------- */
export function About({ navigation }: any) {
  const goKatalog = () => navigation.navigate('Main', { screen: 'Katalog' });
  return (
    <Screen title="Tentang Savor" onBack={() => navigation.goBack()}>
      <View style={{ backgroundColor: C.cream, borderRadius: 24, padding: 22, alignItems: 'center', marginBottom: 14 }}>
        <Pill>Tentang Savor</Pill>
        <T w="b" s={26} c={C.dark} style={{ textAlign: 'center', marginVertical: 10 }}>{'Menyelamatkan makanan layak, menghemat untuk semua.'}</T>
        <T c={C.muted} style={{ textAlign: 'center' }}>Savor menjual makanan sisa yang masih layak dikonsumsi dengan harga diskon, untuk mengurangi makanan terbuang dan membantu penjual mengurangi kerugian.</T>
      </View>
      {[['🎯', 'Misi', 'Mengurangi limbah makanan di sekitar kita.'], ['🤝', 'Untuk Penjual', 'Makanan sisa tetap bernilai, rugi berkurang.'], ['💚', 'Untuk Pembeli', 'Makanan enak, harga hemat hingga 50%.']].map(([e, h, b]) => (
        <Card key={h} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}><T s={28}>{e}</T><View style={{ flex: 1 }}><T w="b" c={C.dark}>{h}</T><T s={13} c={C.muted}>{b}</T></View></Card>))}
      <T w="b" s={20} c={C.dark} style={{ marginVertical: 8 }}>Cara Kerja Savor</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {['Cari makanan diskon', 'Pilih & pesan', 'Bayar', 'Ambil di lokasi'].map((t, i) => (
          <Card key={t} style={{ width: '48%', alignItems: 'center', marginBottom: 0 }}><View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}><T w="b" c="#fff">{i + 1}</T></View><T w="b" s={13} style={{ textAlign: 'center' }}>{t}</T></Card>))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginVertical: 16 }}>
        {[['50%', 'Diskon maks.'], ['100+', 'Mitra penjual'], ['5.000+', 'Porsi selamat']].map(([a, b]) => <View key={b} style={{ alignItems: 'center' }}><T w="b" s={20} c="#2E8B57">{a}</T><T s={12} c={C.muted}>{b}</T></View>)}
      </View>
      <ListRow icon="document-text-outline" label="Syarat dan ketentuan" onPress={() => navigation.navigate('Terms')} />
      <ListRow icon="shield-checkmark-outline" label="Kebijakan privasi" onPress={() => navigation.navigate('Privacy')} />
      <Btn label="Cari Makanan" onPress={goKatalog} style={{ marginTop: 10 }} />
    </Screen>
  );
}

const TERMS: string[][] = [
  ['1. Tentang layanan', 'Savor membantu pembeli menemukan makanan berlebih yang masih layak konsumsi dari penjual lokal. Ketersediaan mengikuti stok penjual.'],
  ['2. Akun dan keamanan', 'Gunakan data akun yang benar. Jaga kerahasiaan kata sandi dan kode verifikasi. Jangan membagikan akses akun kepada pihak lain.'],
  ['3. Informasi makanan', 'Baca deskripsi, porsi, kondisi, serta informasi alergen sebelum memesan. Tanyakan kepada penjual jika ada kebutuhan diet atau alergi.'],
  ['4. Pemesanan dan pembayaran', 'Periksa item, jumlah, harga akhir, serta waktu pengambilan sebelum membayar. Pesanan diproses sesuai konfirmasi yang tampil di aplikasi.'],
  ['5. Pengambilan pesanan', 'Datang ke toko sesuai jadwal. Tunjukkan kode pengambilan hanya kepada penjual dan periksa kesesuaian pesanan saat diterima.'],
  ['6. Pembatalan dan pengembalian', 'Opsi pembatalan mengikuti status pesanan yang tampil. Jika sudah membayar atau mengalami kendala, ajukan bantuan agar pilihan penyelesaian dapat ditinjau.'],
  ['7. Ulasan dan komplain', 'Sampaikan ulasan dengan jujur dan sopan. Sertakan keterangan serta bukti yang relevan saat mengajukan komplain. Jangan mengunggah data pribadi pihak lain.'],
  ['8. Bantuan dan perubahan aturan', 'Hubungi tim Savor melalui Bantuan untuk pertanyaan tentang layanan. Perubahan ketentuan perlu diinformasikan melalui aplikasi sebelum diberlakukan.'],
];
const PRIVACY: string[][] = [
  ['1. Pengendali data', 'Savor dikelola oleh [NAMA BADAN HUKUM PENGELOLA], alamat [ALAMAT]. Kontak pelindungan data pribadi: [EMAIL/PEJABAT PDP].'],
  ['2. Data yang kami proses', 'Data akun (nama, email, nomor telepon, kata sandi dalam bentuk hash), alamat tersimpan, riwayat pesanan dan pembayaran, ulasan, komplain, serta data yang kamu kirim melalui Bantuan. Lokasi perangkat hanya diminta jika kamu mengizinkannya dan dipakai untuk mencari makanan terdekat.'],
  ['3. Tujuan dan dasar pemrosesan', 'Membuat dan mengamankan akun, memproses pesanan dan pembayaran, menyelesaikan kendala, serta memenuhi kewajiban hukum. Dasarnya adalah persetujuanmu dan pelaksanaan perjanjian layanan.'],
  ['4. Berbagi data', 'Penjual menerima nama dan, selama pesanan aktif, nomor teleponmu hanya untuk menyiapkan dan menyerahkan pesanan. Penyedia pembayaran dan infrastruktur memproses data atas nama Savor sesuai perjanjian. Kami tidak menjual data pribadimu.'],
  ['5. Penyimpanan dan penghapusan', 'Data disimpan selama akunmu aktif dan selama diperlukan untuk kewajiban hukum. Setelah akun dihapus, identitasmu dihapus atau disamarkan; catatan transaksi tetap disimpan tanpa identitas untuk pembukuan. Data pesanan lama disamarkan secara berkala.'],
  ['6. Keamanan', 'Kata sandi disimpan dalam bentuk hash, komunikasi memakai HTTPS, sesi dapat dicabut, dan akses ke data pribadi dicatat. Jika terjadi kegagalan pelindungan data, kami memberi tahu kamu dan pihak berwenang sesuai ketentuan hukum.'],
  ['7. Hakmu', 'Kamu dapat mengakses dan mengunduh data, memperbaiki data profil, menarik persetujuan, dan menghapus akun melalui Profil → Privasi dan data saya. Untuk hak lain, hubungi kontak pelindungan data di atas.'],
  ['8. Anak-anak', 'Savor ditujukan bagi pengguna berusia 18 tahun ke atas. Kami tidak dengan sengaja memproses data anak.'],
  ['9. Perubahan kebijakan', 'Jika kebijakan ini berubah, kamu akan diminta membaca dan menyetujui versi terbaru di dalam aplikasi.'],
];
const Legal = ({ navigation, title, rows }: any) => (
  <Screen title={title} onBack={() => navigation.goBack()}>
    <T w="b" s={28} c={C.dark}>{title}</T>
    <View style={{ backgroundColor: C.orangeSoft, borderRadius: 16, padding: 14, marginVertical: 12 }}><T w="b" s={13} c="#8A5412">Draf isi · Belum berlaku</T><T s={13} c="#8A5412">Draf untuk ditinjau penasihat hukum dan disetujui pengelola Savor sebelum dipublikasikan. Bagian dalam [ ] harus diisi.</T></View>
    {rows.map(([h, b]: string[]) => <View key={h} style={{ marginBottom: 14 }}><T w="b" s={16} c={C.dark}>{h}</T><T c={C.muted}>{b}</T></View>)}
    <Btn kind="outline" label="Hubungi Bantuan" onPress={() => navigation.navigate('Help')} />
  </Screen>
);
export const Terms = (p: any) => <Legal {...p} title="Syarat dan ketentuan" rows={TERMS} />;
export const Privacy = (p: any) => <Legal {...p} title="Kebijakan privasi" rows={PRIVACY} />;

/* ---------- Profil, alamat, lokasi ---------- */
export function EditProfile({ navigation }: any) {
  const { user, updateProfile, addresses, showToast } = useStore();
  const [name, setName] = useState(user?.name ?? ''); const [email, setEmail] = useState(user?.email ?? ''); const [phone, setPhone] = useState(user?.phone ?? '');
  const main = addresses.find(a => a.main);
  const save = async () => {
    if (!name.trim() || !email.includes('@')) return showToast('Gagal menyimpan', 'Isi nama dan email yang valid.', 'err');
    if (await updateProfile({ name: name.trim(), email: email.trim(), phone })) { showToast('Berhasil disimpan', 'Perubahan profil berhasil disimpan.'); navigation.goBack(); }
  };
  return (
    <Screen title="Edit profil" onBack={() => navigation.goBack()}>
      <T w="b" s={24} c={C.dark}>Informasi pribadi</T><T c={C.muted} style={{ marginBottom: 14 }}>Pastikan data akunmu selalu terbaru.</T>
      <Field label="Nama lengkap" value={name} onChangeText={setName} />
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Nomor telepon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Card><T w="b" c={C.dark}>Alamat tersimpan</T><T s={13} c={C.muted} style={{ marginVertical: 6 }}>{main ? `${main.label} · ${main.address}` : 'Belum ada alamat'}</T><Pressable onPress={() => navigation.navigate('Addresses')}><T w="b" c={C.primary}>Kelola Alamat →</T></Pressable></Card>
      <Btn label="Simpan Perubahan" onPress={save} />
      <Btn kind="outline" label="Ubah Kata Sandi" onPress={() => navigation.navigate('NewPass', { fromProfile: true })} style={{ marginTop: 10 }} />
    </Screen>
  );
}

export function Addresses({ navigation }: any) {
  const { addresses, makeMain, deleteAddress, showToast } = useStore();
  const del = (a: Address) => Alert.alert('Hapus alamat?', `${a.label} · ${a.address}`, [{ text: 'Batal', style: 'cancel' }, { text: 'Hapus', style: 'destructive', onPress: async () => { if (await deleteAddress(a.id)) showToast('Alamat dihapus', `${a.label} sudah dihapus.`, 'info'); } }]);
  return (
    <Screen title="Kelola alamat" onBack={() => navigation.goBack()} footer={<Btn label="Tambah Alamat Baru" onPress={() => navigation.navigate('AddressForm', {})} />}>
      <T w="b" s={24} c={C.dark}>Alamat kamu</T><T c={C.muted} style={{ marginBottom: 14 }}>Gunakan alamat untuk menemukan makanan terdekat. Pesanan tetap diambil di toko.</T>
      {addresses.length === 0 ? <T c={C.muted}>Belum ada alamat tersimpan.</T> : null}
      {addresses.map(a => (
        <Card key={a.id}>
          <T w="b" s={18} c={C.dark}>{a.label}{a.main ? ' · Utama' : ''}</T>
          <T s={13} c={C.muted} style={{ marginVertical: 4 }}>{a.name} · {a.phone}</T>
          <T c={C.muted}>{a.address}</T>
          {a.main ? <T w="b" s={13} c={C.primary} style={{ marginTop: 8 }}>✓ Digunakan untuk pencarian</T> : <Pressable onPress={() => makeMain(a.id)}><T w="b" s={13} c={C.primary} style={{ marginTop: 8 }}>Jadikan alamat utama</T></Pressable>}
          <View style={{ flexDirection: 'row', gap: 18, marginTop: 10 }}>
            <Pressable onPress={() => navigation.navigate('AddressForm', { id: a.id })}><T w="b" s={13} c={C.primary}>Ubah alamat</T></Pressable>
            <Pressable onPress={() => del(a)}><T w="b" s={13} c={C.primary}>Hapus</T></Pressable>
          </View>
        </Card>))}
    </Screen>
  );
}

export function AddressForm({ navigation, route }: any) {
  const { addresses, saveAddress, showToast, user } = useStore();
  const old = addresses.find(a => a.id === route.params?.id);
  const [label, setLabel] = useState(old?.label ?? ''); const [name, setName] = useState(old?.name ?? user?.name ?? '');
  const [phone, setPhone] = useState(old?.phone ?? user?.phone ?? ''); const [address, setAddress] = useState(old?.address ?? '');
  const [note, setNote] = useState(old?.note ?? ''); const [main, setMain] = useState(old?.main ?? addresses.length === 0);
  const save = async () => {
    if (!label.trim() || !address.trim()) return showToast('Gagal menyimpan', 'Isi label dan alamat lengkap.', 'err');
    if (await saveAddress({ id: old?.id ?? '', label: label.trim(), name, phone, address: address.trim(), note, main })) { showToast('Berhasil disimpan', 'Alamat sudah disimpan.'); navigation.goBack(); }
  };
  return (
    <Screen title={old ? 'Ubah alamat' : 'Tambah alamat'} onBack={() => navigation.goBack()}>
      <T w="b" s={24} c={C.dark} style={{ marginBottom: 14 }}>Simpan lokasi baru</T>
      <Field label="Label alamat" placeholder="Rumah" value={label} onChangeText={setLabel} />
      <Field label="Nama kontak" value={name} onChangeText={setName} />
      <Field label="Nomor telepon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <T s={13} style={{ marginBottom: 6 }}>Alamat lengkap</T>
      <TextInput value={address} onChangeText={setAddress} multiline numberOfLines={3} style={[inputBox, { height: 90, marginBottom: 14 }]} />
      <Field label="Catatan lokasi (opsional)" placeholder="Pagar hijau, dekat minimarket" value={note} onChangeText={setNote} />
      <Pressable onPress={() => setMain(!main)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 }}><Ionicons name={main ? 'checkbox' : 'square-outline'} size={22} color={C.primary} /><T w="b" c={C.primary}>Jadikan alamat utama</T></Pressable>
      <Btn label="Simpan Alamat" onPress={save} />
    </Screen>
  );
}

export function PickLocation({ navigation }: any) {
  const { addresses, showToast } = useStore();
  const [sel, setSel] = useState(addresses.find(a => a.main)?.address ?? '');
  const [here, setHere] = useState('');
  const useHere = async () => {
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (p.status !== 'granted') return showToast('Izin lokasi ditolak', 'Pilih alamat tersimpan atau cari manual.', 'warn');
      const pos = await Location.getCurrentPositionAsync({});
      const g = (await Location.reverseGeocodeAsync(pos.coords))[0];
      const label = [g?.city ?? g?.subregion, g?.region].filter(Boolean).join(', ') || 'Lokasi saat ini';
      setHere(label); setSel(label);
    } catch { showToast('Gagal mengambil lokasi', 'Coba lagi atau pilih alamat tersimpan.', 'err'); }
  };
  return (
    <Screen title="Pilih Lokasi" onBack={() => navigation.goBack()} scroll footer={<Btn label="Konfirmasi Lokasi" onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })} />}>
      <View style={{ height: 160, borderRadius: 20, backgroundColor: '#DDEEDF', overflow: 'hidden', marginBottom: 16, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 78, height: 14, backgroundColor: '#fff' }} /><View style={{ position: 'absolute', top: 0, bottom: 0, left: '40%', width: 14, backgroundColor: '#fff' }} />
        <Ionicons name="location" size={42} color={C.orange} />
      </View>
      <Pressable onPress={useHere} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, marginBottom: 16 }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="locate" size={20} color={C.primary} /></View>
        <View style={{ flex: 1 }}><T w="b">Gunakan lokasi saat ini</T><T s={13} c={C.muted}>{here || 'Ketuk untuk mengambil lokasi'}</T></View>
      </Pressable>
      <T w="b" s={17} c={C.dark} style={{ marginBottom: 8 }}>Alamat tersimpan</T>
      {addresses.map(a => (
        <Pressable key={a.id} onPress={() => setSel(a.address)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, borderRadius: 16, borderWidth: 1.5, borderColor: sel === a.address ? C.primary : C.border, backgroundColor: sel === a.address ? C.soft : C.white }}>
          <Ionicons name={a.label === 'Rumah' ? 'home-outline' : 'storefront-outline'} size={22} color={C.primary} /><View style={{ flex: 1 }}><T w="b">{a.label}</T><T s={13} c={C.muted}>{a.address}</T></View>
        </Pressable>))}
    </Screen>
  );
}

/* ---------- Toko, ulasan ---------- */
export function Shop({ navigation, route }: any) {
  const name: string = route.params.name;
  const { foods: all } = useStore();
  const foods = all.filter(f => f.shop === name);
  const [cat, setCat] = useState('Semua');
  const list = foods.filter(f => cat === 'Semua' || f.cat === cat);
  const cats = ['Semua', ...Array.from(new Set(foods.map(f => f.cat)))];
  const n = foods[0]?.ratingCount ?? 0;
  return (
    <Screen title={name} onBack={() => navigation.goBack()}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <View style={{ width: 70, height: 70, borderRadius: 20, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="storefront-outline" size={34} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <T w="b" s={24} c={C.dark}>{name}</T>
          <Pressable onPress={() => navigation.navigate('Reviews', { shop: name })}><T c={C.muted}>★ {rating(name).toFixed(1)}{n ? ` (${n})` : ''} · 500 m · <T w="b" c={C.primary}>Lihat ulasan</T></T></Pressable>
        </View>
        <Pill>Buka</Pill>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.soft, borderRadius: 16, padding: 14, marginBottom: 14 }}><T>🕒 Buka hari ini</T><T w="b">10.00 – 22.00</T></View>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>{cats.map(c => <Chip key={c} label={c === 'Semua' ? `Semua (${foods.length})` : c} active={cat === c} onPress={() => setCat(c)} />)}</View>
      {list.map(f => <FoodRow key={f.id} f={f} onPress={() => navigation.navigate('FoodDetail', { id: f.id })} />)}
    </Screen>
  );
}

type ReviewData = { avg: number; count: number; dist: number[]; items: { name: string; stars: number; text: string; date: string }[] };
export function Reviews({ navigation, route }: any) {
  const shop: string = route.params.shop;
  const [d, setD] = useState<ReviewData | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api<ReviewData>(`/shops/${encodeURIComponent(shop)}/reviews`).then(setD).catch(e => setErr(e instanceof ApiError ? e.message : 'Gagal memuat ulasan.')); }, [shop]);
  return (
    <Screen title="Ulasan dan rating" onBack={() => navigation.goBack()}>
      <T w="b" s={26} c={C.dark} style={{ marginBottom: 12 }}>Kata mereka tentang {shop}</T>
      {err ? <T c="#A33A2E">{err}</T> : !d ? <ActivityIndicator color={C.primary} /> : <>
        <Card>
          <T w="b" s={34} c={C.dark}>{d.count ? d.avg.toFixed(1).replace('.', ',') : '–'} / 5</T>
          <T s={13} c={C.muted} style={{ marginBottom: 10 }}>{d.count} ulasan dari pembeli</T>
          {[5, 4, 3, 2, 1].map(s => (
            <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <T w="b" s={13} style={{ width: 14 }}>{s}</T>
              <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: '#E1E8E2' }}><View style={{ width: `${d.count ? (d.dist[s - 1] / d.count) * 100 : 0}%`, height: 8, borderRadius: 4, backgroundColor: '#D58A32' }} /></View>
              <T s={12} c={C.muted} style={{ width: 30, textAlign: 'right' }}>{d.dist[s - 1]}</T>
            </View>))}
        </Card>
        <T w="b" s={18} c={C.dark} style={{ marginBottom: 8 }}>Ulasan terbaru</T>
        {d.items.length === 0 ? <T c={C.muted}>Belum ada ulasan untuk toko ini.</T> : d.items.map((r, i) => (
          <Card key={i}><T w="b" c={C.dark}>{r.name}</T><T c="#D58A32">{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</T><T c={C.muted} style={{ marginVertical: 4 }}>{r.text}</T><T s={12} c="#98A39C">Pembelian terverifikasi · {r.date}</T></Card>))}
      </>}
    </Screen>
  );
}

const LABELS = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Enak sekali!'];
export function WriteReview({ navigation, route }: any) {
  const { orders, addReview, showToast, user } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  const [stars, setStars] = useState(5); const [text, setText] = useState('');
  if (!o) return null;
  const f = byId(o.items[0].id);
  const send = async () => { if (!text.trim()) return showToast('Ulasan kosong', 'Ceritakan pengalamanmu dulu.', 'warn'); if (await addReview(o.no, stars, text.trim())) { showToast('Ulasan terkirim', 'Terima kasih sudah berbagi pengalaman.'); navigation.goBack(); } };
  return (
    <Screen title="Tulis ulasan" onBack={() => navigation.goBack()}>
      <T w="b" s={24} c={C.dark} style={{ marginBottom: 12 }}>Bagaimana makananmu?</T>
      <Card><T w="b" s={16} c={C.dark}>{f.name} · {f.shop}</T><T s={13} c={C.muted}>Pesanan {o.no} · Selesai</T></Card>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 6 }}>{[1, 2, 3, 4, 5].map(s => <Pressable key={s} onPress={() => setStars(s)}><Ionicons name={s <= stars ? 'star' : 'star-outline'} size={40} color="#D58A32" /></Pressable>)}</View>
      <T w="b" s={18} c={C.primary} style={{ marginBottom: 12 }}>{LABELS[stars]}</T>
      <T w="b" c={C.dark} style={{ marginBottom: 6 }}>Ceritakan pengalamanmu</T>
      <TextInput value={text} onChangeText={t => setText(t.slice(0, 500))} multiline placeholder="Makanannya enak, porsinya pas, dan proses pengambilannya mudah." placeholderTextColor="#98A39C" style={[inputBox, { height: 130 }]} />
      <T s={12} c={C.muted} style={{ marginVertical: 6 }}>{text.length}/500 karakter</T>
      <Pressable onPress={() => Alert.alert('Segera hadir', 'Unggah foto belum dipasang di versi ini.')} style={{ borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, padding: 16, marginBottom: 10 }}><T c={C.muted}>+  Tambah Foto (opsional)</T></Pressable>
      <T s={12} c={C.muted} style={{ marginBottom: 14 }}>Ulasanmu tampil dengan nama {user?.name}. Jangan sertakan informasi pribadi.</T>
      <Btn label="Kirim Ulasan" onPress={send} />
    </Screen>
  );
}

/* ---------- Batalkan pesanan ---------- */
const REASONS = ['Ingin mengubah pesanan', 'Waktu pengambilan tidak cocok', 'Alasan lainnya'];
export function CancelOrder({ navigation, route }: any) {
  const { orders, cancelOrder } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  const [r, setR] = useState(REASONS[0]);
  if (!o) return null;
  const yes = async () => { if (await cancelOrder(o.no, r)) navigation.replace('Cancelled', { no: o.no }); };
  return (
    <Screen title="Batalkan pesanan" onBack={() => navigation.goBack()}>
      <T w="b" s={24} c={C.dark} style={{ marginBottom: 12 }}>Detail pesanan</T>
      <Card><T w="b" c={C.dark}>{o.no} · {o.status}</T>{o.items.map(i => <T key={i.id} c={C.muted}>{byId(i.id).name} ×{i.qty}</T>)}<T c={C.muted}>Total {rp(o.total)}</T></Card>
      <Sheet visible onClose={() => navigation.goBack()}>
        <T w="b" s={22} c={C.dark}>Batalkan pesanan?</T>
        <T c={C.muted} style={{ marginVertical: 8 }}>Pilih alasan pembatalan untuk pesanan {o.no}. Pesanan ini belum dibayar.</T>
        {REASONS.map(x => <Pressable key={x} onPress={() => setR(x)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}><Ionicons name={r === x ? 'radio-button-on' : 'radio-button-off'} size={22} color={C.primary} /><T>{x}</T></Pressable>)}
        <T s={13} c={C.muted} style={{ marginVertical: 8 }}>Pesanan yang dibatalkan tidak dapat dipulihkan.</T>
        <Btn kind="danger" label="Ya, Batalkan" onPress={yes} />
        <Btn kind="outline" label="Tetap Lanjutkan Pesanan" onPress={() => navigation.goBack()} style={{ marginTop: 10 }} />
      </Sheet>
    </Screen>
  );
}
export function Cancelled({ navigation, route }: any) {
  const { orders } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  if (!o) return null;
  return (
    <Screen title="Pesanan dibatalkan" onBack={() => navigation.navigate('Main', { screen: 'Pesanan' })}>
      <View style={{ backgroundColor: C.soft, borderRadius: 16, padding: 14, marginBottom: 14 }}><T w="b" c={C.primary}>Pesanan berhasil dibatalkan</T></View>
      <T w="b" s={26} c={C.dark}>Pesanan dibatalkan</T><T c={C.muted} style={{ marginBottom: 14 }}>Kamu bisa memesan kembali kapan saja.</T>
      <Card>
        {[['Nomor pesanan', o.no], ['Pesanan', `${byId(o.items[0].id).name} ×${o.items[0].qty} · ${byId(o.items[0].id).shop}`], ['Status pembayaran', 'Belum dibayar · Tidak ada tagihan'], ['Alasan pembatalan', o.reason ?? '-']].map(([a, b]) => <View key={a} style={{ marginBottom: 8 }}><T s={13} c={C.muted}>{a}</T><T w="b" c={C.dark}>{b}</T></View>)}
      </Card>
      <Btn label="Cari Makanan Lain" onPress={() => navigation.navigate('Main', { screen: 'Katalog' })} />
      <Btn kind="outline" label="Lihat Riwayat Pesanan" onPress={() => navigation.navigate('Main', { screen: 'Pesanan' })} style={{ marginTop: 10 }} />
    </Screen>
  );
}

/* ---------- Komplain ---------- */
const ISSUES = ['Makanan tidak sesuai pesanan', 'Makanan tidak layak dikonsumsi', 'Pesanan tidak bisa diambil', 'Lainnya'];
export function Complaint({ navigation, route }: any) {
  const { orders, user, addComplaint, showToast } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  const [type, setType] = useState(ISSUES[0]); const [text, setText] = useState(''); const [email, setEmail] = useState(user?.email ?? '');
  if (!o) return null;
  const send = async () => {
    if (text.trim().length < 10 || !email.includes('@')) return showToast('Data belum lengkap', 'Ceritakan kendalamu (min. 10 karakter) dan isi email.', 'warn');
    const c = await addComplaint({ order: o.no, type, text: text.trim(), email: email.trim() }); if (c) navigation.replace('ComplaintSent', { id: c.id });
  };
  return (
    <Screen title="Ajukan komplain" onBack={() => navigation.goBack()}>
      <T w="b" s={24} c={C.dark}>Ada masalah pesanan?</T>
      <T c={C.muted} style={{ marginBottom: 12 }}>Pesanan {o.no} · {byId(o.items[0].id).shop}{'\n'}{byId(o.items[0].id).name} ×{o.items[0].qty}</T>
      <T w="b" c={C.dark} style={{ marginBottom: 6 }}>Jenis kendala</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginBottom: 14 }}>{ISSUES.map(i => <Chip key={i} label={i} active={type === i} onPress={() => setType(i)} />)}</View>
      <T w="b" c={C.dark} style={{ marginBottom: 6 }}>Ceritakan kendalamu</T>
      <TextInput value={text} onChangeText={setText} multiline placeholder="Saya menerima menu yang berbeda dari pesanan." placeholderTextColor="#98A39C" style={[inputBox, { height: 120, marginBottom: 14 }]} />
      <Pressable onPress={() => Alert.alert('Segera hadir', 'Unggah foto belum dipasang di versi ini.')} style={{ borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, padding: 16, marginBottom: 4 }}><T c={C.muted}>+  Unggah Foto</T></Pressable>
      <T s={12} c={C.muted} style={{ marginBottom: 14 }}>JPG atau PNG · Maks. 5 MB per foto</T>
      <Field label="Email untuk tindak lanjut" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <T s={12} c={C.muted} style={{ marginBottom: 14 }}>Tim Savor akan meninjau laporanmu. Jangan unggah data pribadi atau bukti pembayaran lengkap.</T>
      <Btn label="Kirim Komplain" onPress={send} />
    </Screen>
  );
}
export function ComplaintSent({ navigation, route }: any) {
  const { complaints } = useStore();
  const c = complaints.find(x => x.id === route.params.id);
  if (!c) return null;
  return (
    <Screen title="Komplain terkirim" onBack={() => navigation.navigate('Main', { screen: 'Pesanan' })}>
      <View style={{ backgroundColor: C.soft, borderRadius: 16, padding: 14, marginBottom: 14 }}><T w="b" c={C.primary}>Laporan berhasil dikirim</T></View>
      <T w="b" s={26} c={C.dark}>Kami bantu tindak lanjuti</T><T c={C.muted} style={{ marginBottom: 14 }}>Pantau status laporan melalui Bantuan. Pembaruan juga dikirim melalui email.</T>
      <Card><T w="b" s={20} c={C.dark}>Laporan {c.id}</T><T w="b" c={C.primary} style={{ marginVertical: 6 }}>Status: Menunggu peninjauan</T><T c={C.muted}>Pesanan {c.order}{'\n'}{c.type}{'\n'}{c.email}</T></Card>
      <T w="b" s={17} c={C.dark} style={{ marginBottom: 6 }}>Langkah selanjutnya</T>
      {['Tim Savor memeriksa bukti yang dikirim.', 'Penjual dihubungi terkait laporanmu.', 'Hasil peninjauan dikirim melalui email.'].map((s, i) => <T key={s} c={C.muted}>{i + 1}. {s}</T>)}
      <Btn label="Lihat Bantuan" onPress={() => navigation.navigate('Help')} style={{ marginTop: 16 }} />
      <Btn kind="outline" label="Kembali ke Pesanan" onPress={() => navigation.navigate('Main', { screen: 'Pesanan' })} style={{ marginTop: 10 }} />
    </Screen>
  );
}

/* ---------- Privasi dan data saya (hak pengguna atas data pribadi) ---------- */
export function PrivacyData({ navigation }: any) {
  const { exportData, deleteAccount, logoutAll, showToast } = useStore();
  const [pw, setPw] = useState(''); const [busy, setBusy] = useState(false);
  const doExport = async () => {
    if (!pw) return showToast('Kata sandi diperlukan', 'Masukkan kata sandi untuk mengonfirmasi.', 'warn');
    setBusy(true); const d = await exportData(pw); setBusy(false);
    if (d) Share.share({ title: 'Data Savor saya', message: JSON.stringify(d, null, 2) }).catch(() => {});
  };
  const doDelete = () => {
    if (!pw) return showToast('Kata sandi diperlukan', 'Masukkan kata sandi untuk mengonfirmasi.', 'warn');
    Alert.alert('Hapus akun secara permanen?', 'Alamat, favorit, dan data profilmu dihapus. Catatan transaksi disimpan tanpa identitas. Tindakan ini tidak bisa dibatalkan.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus akun', style: 'destructive', onPress: async () => { if (await deleteAccount(pw)) { showToast('Akun dihapus', 'Terima kasih sudah memakai Savor.', 'info'); navigation.reset({ index: 0, routes: [{ name: 'Auth' }] }); } } },
    ]);
  };
  const outAll = () => Alert.alert('Keluar dari semua perangkat?', 'Kamu perlu masuk lagi di setiap perangkat, termasuk yang ini.', [{ text: 'Batal', style: 'cancel' }, { text: 'Keluar semua', style: 'destructive', onPress: async () => { await logoutAll(); navigation.reset({ index: 0, routes: [{ name: 'Auth' }] }); } }]);
  return (
    <Screen title="Privasi dan data saya" onBack={() => navigation.goBack()}>
      <T w="b" s={22} c={C.dark}>Kendalikan datamu</T>
      <T c={C.muted} style={{ marginVertical: 8 }}>Kamu berhak mengakses, mengunduh, dan menghapus data pribadimu. Untuk mengunduh atau menghapus, konfirmasi dengan kata sandi.</T>
      <Field label="Kata sandi" secureTextEntry value={pw} onChangeText={setPw} />
      <Btn kind="outline" label={busy ? 'Menyiapkan…' : 'Unduh data saya'} onPress={doExport} disabled={busy} />
      <Btn kind="outline" label="Keluar dari semua perangkat" onPress={outAll} />
      <Btn kind="danger" label="Hapus akun" onPress={doDelete} />
      <Card style={{ marginTop: 8, paddingVertical: 4 }}>
        <ListRow icon="shield-checkmark-outline" label="Kebijakan privasi" onPress={() => navigation.navigate('Privacy')} />
        <ListRow icon="document-text-outline" label="Syarat dan ketentuan" onPress={() => navigation.navigate('Terms')} />
      </Card>
    </Screen>
  );
}
