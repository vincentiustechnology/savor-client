import React, { useState } from 'react';
import { View, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { useFocusEffect } from '@react-navigation/native';
import { C, rp } from '../theme';
import { byId } from '../data';
import { T, Btn, Field, Screen, Card, Chip, Steps, useCountdown } from '../ui';
import { useStore } from '../store';
import { statusStyle } from './Main';

const SLOTS = ['20:00 – 21:00', '21:00 – 22:00'];
const METHODS = [['Transfer Bank', 'BCA · BNI · Mandiri'], ['E-Wallet', 'OVO · DANA · GoPay'], ['Bayar di tempat (COD)', '']];

export function Checkout({ navigation }: any) {
  const { user, cart, sub, fee, count, placeOrder, showToast } = useStore();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(user?.name ?? ''); const [phone, setPhone] = useState(user?.phone ?? '');
  const [slot, setSlot] = useState(SLOTS[0]); const [note, setNote] = useState(''); const [m, setM] = useState(0);
  const pay = async () => {
    if (busy) return;
    if (!count) return showToast('Keranjang kosong', 'Pilih makanan dulu.', 'warn');
    if (!name.trim() || phone.replace(/\D/g, '').length < 8) return showToast('Data belum lengkap', 'Isi nama penerima dan nomor HP.', 'warn');
    setBusy(true);
    const o = await placeOrder({ pickup: 'Hari ini, ' + slot, method: METHODS[m][0], note, name: name.trim(), phone });
    setBusy(false);
    if (o) navigation.replace(m === 2 ? 'Success' : 'Payment', { no: o.no, method: METHODS[m][0] });
  };
  return (
    <Screen title="Checkout" onBack={() => navigation.goBack()} footer={
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View><T s={12} c={C.muted}>Total bayar</T><T w="b" s={20} c={C.primary}>{rp(sub + fee)}</T></View>
        <Btn label={busy ? 'Memproses…' : 'Buat Pesanan'} onPress={pay} style={{ flex: 1 }} />
      </View>}>
      <Steps step={2} />
      <Card>
        <T w="b" s={17} c={C.dark} style={{ marginBottom: 12 }}>Informasi Pengambilan</T>
        <Field label="Nama penerima" value={name} onChangeText={setName} />
        <Field label="No. HP" placeholder="08xx xxxx xxxx" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        <T s={13} style={{ marginBottom: 6 }}>Waktu ambil (hari ini)</T>
        <View style={{ flexDirection: 'row', marginBottom: 14 }}>{SLOTS.map(s => <Chip key={s} label={s} active={slot === s} onPress={() => setSlot(s)} />)}</View>
        <Field label="Catatan untuk penjual" placeholder="Sambal dipisah ya" value={note} onChangeText={setNote} />
      </Card>
      <T w="b" s={17} c={C.dark} style={{ marginBottom: 10 }}>Metode Pembayaran</T>
      {METHODS.map(([a, b], i) => (
        <Pressable key={a} onPress={() => setM(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, borderRadius: 16, borderWidth: 1.5, borderColor: m === i ? C.primary : C.border, backgroundColor: m === i ? C.soft : C.white }}>
          <Ionicons name={m === i ? 'radio-button-on' : 'radio-button-off'} size={22} color={C.primary} />
          <View><T w="b">{a}</T>{b ? <T s={12} c={C.muted}>{b}</T> : null}</View>
        </Pressable>))}
      <Card style={{ marginTop: 6 }}>
        <T w="b" s={17} c={C.dark} style={{ marginBottom: 8 }}>Pesanan Kamu</T>
        {Object.entries(cart).map(([id, q]) => <View key={id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}><T>{byId(id).name} ×{q}</T><T>{rp(byId(id).price * q)}</T></View>)}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T c={C.muted}>Biaya layanan</T><T c={C.muted}>{rp(fee)}</T></View>
      </Card>
    </Screen>
  );
}

const HOW: [string, string][] = [
  ['ATM BCA', 'Pilih Transaksi Lainnya → Transfer → ke BCA Virtual Account, masukkan nomor VA, lalu konfirmasi jumlah.'],
  ['m-BCA (Mobile Banking)', 'Buka m-BCA → m-Transfer → BCA Virtual Account, masukkan nomor VA, lalu masukkan PIN.'],
  ['KlikBCA (Internet Banking)', 'Login KlikBCA → Transfer Dana → Transfer ke BCA Virtual Account, masukkan nomor VA.'],
];
export function Payment({ navigation, route }: any) {
  const { orders, payOrder } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  const left = useCountdown(3600);
  const [open, setOpen] = useState(-1);
  if (!o) return null;
  const h = String(Math.floor(left / 3600)).padStart(2, '0'), mi = String(Math.floor((left % 3600) / 60)).padStart(2, '0'), s = String(left % 60).padStart(2, '0');
  const paid = async () => { if (await payOrder(o.no)) navigation.replace('Success', { no: o.no, method: route.params.method }); };
  return (
    <Screen title="Pembayaran" onBack={() => navigation.navigate('Main', { screen: 'Pesanan' })} footer={<Btn label="Saya Sudah Bayar" onPress={paid} />}>
      <View style={{ backgroundColor: C.orangeSoft, borderRadius: 18, padding: 16, marginBottom: 14 }}>
        <T c="#C26A12" s={13}>Selesaikan pembayaran dalam</T><T w="b" s={30} c="#C26A12">{h} : {mi} : {s}</T>
      </View>
      <Card>
        <T w="b" s={17}>{route.params.method}</T>
        <T s={13} c={C.muted} style={{ marginTop: 10 }}>Nomor Virtual Account (contoh)</T>
        <T w="b" s={22} c={C.dark} selectable>8077 0812 3456 7890</T>
        <View style={{ height: 1, backgroundColor: C.border, marginVertical: 10 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T c={C.muted}>Total pembayaran</T><T w="b" s={18} c={C.primary}>{rp(o.total)}</T></View>
      </Card>
      <T w="b" s={17} c={C.dark} style={{ marginBottom: 8 }}>Cara membayar</T>
      <Card style={{ paddingVertical: 4 }}>
        {HOW.map(([a, b], i) => (
          <Pressable key={a} onPress={() => setOpen(open === i ? -1 : i)} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: C.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T w="b">{a}</T><Ionicons name={open === i ? 'chevron-up' : 'chevron-down'} size={18} color={C.muted} /></View>
            {open === i ? <T s={13} c={C.muted} style={{ marginTop: 6 }}>{b}</T> : null}
          </Pressable>))}
      </Card>
      <Pressable onPress={() => Alert.alert('Segera hadir', 'Unggah bukti transfer belum dipasang di versi demo.')} style={{ borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#B9C7BD', padding: 20, alignItems: 'center', marginBottom: 10 }}>
        <Ionicons name="cloud-upload-outline" size={26} color="#2E8B57" /><T w="b">Unggah bukti transfer</T><T s={12} c={C.muted}>JPG atau PNG, maks. 5 MB</T>
      </Pressable>
      <T c={C.muted} s={12}>Versi demo: belum ada payment gateway. Tombol “Saya Sudah Bayar” langsung menandai pesanan sebagai dibayar di server.</T>
    </Screen>
  );
}

export function Success({ navigation, route }: any) {
  const { orders } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ alignSelf: 'stretch' }}><Steps step={3} /></View>
        <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="checkmark-circle" size={80} color="#2E8B57" /></View>
        <T w="b" s={24} c={C.dark} style={{ marginTop: 20 }}>Pesanan berhasil dibuat!</T>
        <T c={C.muted} style={{ marginBottom: 20 }}>Terima kasih sudah ikut menyelamatkan makanan 🌱</T>
        <Card style={{ alignSelf: 'stretch' }}>
          {[['No. pesanan', route.params.no], ['Ambil', o?.pickup ?? ''], ['Pembayaran', route.params.method], ['Total', rp(o?.total ?? 0)]].map(([a, b]) => <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}><T c={C.muted}>{a}</T><T w="b">{b}</T></View>)}
        </Card>
        <Btn label="Lihat Status Pesanan" onPress={() => navigation.replace('OrderDetail', { no: route.params.no })} style={{ alignSelf: 'stretch' }} />
        <Btn kind="outline" label="Kembali ke Beranda" onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })} style={{ alignSelf: 'stretch', marginTop: 12 }} />
      </View>
    </Screen>
  );
}

const STEPS = ['Pesanan dibuat', 'Pembayaran terverifikasi', 'Sedang disiapkan', 'Siap diambil', 'Selesai'];
export function OrderDetail({ navigation, route }: any) {
  const { orders, completeOrder, showToast, refreshOrders } = useStore();
  const o = orders.find(x => x.no === route.params.no);
  useFocusEffect(React.useCallback(() => { refreshOrders(); const t = setInterval(refreshOrders, 8000); return () => clearInterval(t); }, []));
  if (!o) return <Screen title="Detail Pesanan" onBack={() => navigation.goBack()}><T>Pesanan tidak ditemukan.</T></Screen>;
  const [bg, fg] = statusStyle(o.status);
  const cur = o.status === 'Menunggu pembayaran' ? 0 : o.status === 'Berlangsung' ? (o.stage === 'siap' ? 3 : o.stage === 'disiapkan' ? 2 : 1) : o.status === 'Selesai' ? 4 : -1;
  const shop = byId(o.items[0].id).shop;
  return (
    <Screen title="Detail Pesanan" onBack={() => navigation.goBack()}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <View><T s={12} c={C.muted}>No. pesanan</T><T w="b" s={17} c={C.dark}>{o.no}</T></View>
          <View style={{ backgroundColor: bg, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T w="b" s={12} c={fg}>{o.status}</T></View>
        </View>
        {cur >= 0 ? STEPS.map((st, i) => (
          <View key={st} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 }}>
            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: i < cur || (i === cur && cur === 4) || (i === 0) ? '#2E8B57' : i === cur ? C.orange : '#D5DED8' }} />
            <T w={i <= cur ? 'b' : 'r'} c={i <= cur ? C.dark : C.muted}>{st}</T>
          </View>)) : <T c={C.muted}>{o.status === 'Tidak diambil' ? 'Pesanan tidak diambil sampai batas waktu pengambilan.' : `Pesanan ini dibatalkan${o.reason ? `: ${o.reason}` : ''}.`}</T>}
      </Card>
      {o.status === 'Berlangsung' ? (
        <Card style={{ alignItems: 'center' }}>
          <T s={13} c={C.muted} style={{ marginBottom: 8 }}>Tunjukkan kode ini ke penjual</T>
          <QRCode value={`${o.no}|${o.pin}`} size={180} color={C.dark} />
          <View style={{ alignItems: 'center', marginTop: 12 }}><T s={12} c={C.muted}>Kode PIN</T><T w="b" s={24} c={C.primary}>{o.pin.split('').join(' ')}</T></View>
        </Card>) : null}
      <Card><T w="b" s={16} c={C.dark}>Pengambilan</T><T style={{ marginTop: 6 }}>{shop}</T><T c={C.muted}>{o.pickup}</T></Card>
      <Card>
        <T w="b" s={16} c={C.dark} style={{ marginBottom: 6 }}>Item pesanan</T>
        {o.items.map(i => <View key={i.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T>{byId(i.id).name} ×{i.qty}</T><T>{rp(byId(i.id).price * i.qty)}</T></View>)}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}><T w="b">Total</T><T w="b" c={C.primary}>{rp(o.total)}</T></View>
      </Card>
      {o.status === 'Menunggu pembayaran' ? <>
        <Btn label="Lanjutkan Pembayaran" onPress={() => navigation.navigate('Payment', { no: o.no, method: 'Transfer Bank' })} />
        <Btn kind="danger" label="Batalkan Pesanan" onPress={() => navigation.navigate('CancelOrder', { no: o.no })} style={{ marginTop: 10 }} /></> : null}
      {o.status === 'Berlangsung' ? <>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Btn kind="outline" label="Hubungi Penjual" style={{ flex: 1 }} onPress={() => Alert.alert('Segera hadir', 'Kontak penjual belum tersambung di versi demo.')} />
          <Btn label="Bantuan" style={{ flex: 1 }} onPress={() => navigation.navigate('Help')} />
        </View>
        <Btn kind="outline" label="Tandai selesai (demo)" onPress={async () => { if (await completeOrder(o.no)) showToast('Pesanan selesai', 'Kamu sekarang bisa menulis ulasan.', 'info'); }} style={{ marginTop: 10 }} />
      </> : null}
      {o.status === 'Selesai' ? <>
        {o.reviewed ? <T c={C.muted} style={{ textAlign: 'center', marginBottom: 10 }}>Terima kasih, ulasanmu sudah terkirim.</T> : <Btn label="Tulis Ulasan" onPress={() => navigation.navigate('WriteReview', { no: o.no })} />}
        <Btn kind="outline" label="Ajukan Komplain" onPress={() => navigation.navigate('Complaint', { no: o.no })} style={{ marginTop: 10 }} />
      </> : null}
    </Screen>
  );
}
