import React, { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, FlatList, TextInput, Alert, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { C, F, rp } from '../theme';
import { useFocusEffect } from '@react-navigation/native';
import { Cat, byId, disc, rating } from '../data';
import { T, Btn, Chip, Screen, Thumb, Price, FoodRow, Stepper, Card, Empty, Skel, ListRow } from '../ui';
import { useStore, Status } from '../store';
import { TopBar, FilterSheet, Filters, DEFAULT_FILTERS, SoldOut, confirmLogout } from './Extra';

export const statusStyle = (s: Status): [string, string] => (s === 'Selesai' ? [C.soft, C.primary] : s === 'Dibatalkan' || s === 'Tidak diambil' ? ['#FBE9E7', '#A33A2E'] : [C.orangeSoft, '#C26A12']);

export function Home({ navigation }: any) {
  const { foods } = useStore();
  const go = (id: string) => navigation.navigate('FoodDetail', { id });
  return (
    <Screen tab>
      <TopBar navigation={navigation} />
      <View style={{ backgroundColor: C.cream, borderRadius: 24, padding: 20, marginBottom: 16 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: C.soft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 }}><T w="s" s={12} c={C.primary}>♻ Kurangi food waste</T></View>
        <T w="b" s={28} c={C.dark}>{'Makanan enak,\nharga hemat!'}</T>
        <T c={C.muted} style={{ marginVertical: 10 }}>Selamatkan makanan, nikmati harga spesial malam ini.</T>
        <Btn label="Cari Makanan" onPress={() => navigation.navigate('Katalog')} />
      </View>
      <Pressable onPress={() => navigation.navigate('Katalog')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, marginBottom: 22 }}>
        <Ionicons name="search" size={18} color={C.muted} /><T c="#98A39C">Cari makanan, toko...</T>
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
        <T w="b" s={20} c={C.dark}>Promo hari ini</T>
        <Pressable onPress={() => navigation.navigate('Katalog')}><T w="b" s={13} c={C.primary}>Lihat semua →</T></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 22 }}>
        {[...foods].sort((a, b) => disc(b) - disc(a)).slice(0, 2).map(f => (
          <Pressable key={f.id} onPress={() => go(f.id)} style={{ width: 230, marginRight: 12, padding: 12, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: C.border }}>
            <Thumb f={f} size={100} />
            <T w="b" s={16} c={C.dark} style={{ marginTop: 10 }}>{f.name}</T>
            <T w="b" s={13} c={C.orange}>Diskon spesial</T>
            <T s={12} c={C.muted}>{f.shop}</T>
          </Pressable>
        ))}
      </ScrollView>
      <T w="b" s={20} c={C.dark} style={{ marginBottom: 12 }}>Makanan sisa hari ini</T>
      {foods.slice(0, 3).map(f => <FoodRow key={f.id} f={f} onPress={() => go(f.id)} />)}
    </Screen>
  );
}

const CATS: ('Semua' | Cat)[] = ['Semua', 'Nasi', 'Roti', 'Snack', 'Minuman'];
export function Catalog({ navigation }: any) {
  const [q, setQ] = useState(''); const [fl, setFl] = useState<Filters>(DEFAULT_FILTERS); const [sheet, setSheet] = useState(false);
  const { foods, foodsLoaded, refreshFoods } = useStore();
  const loading = !foodsLoaded;
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => navigation.addListener('focus', refreshFoods), [navigation]);
  const onRefresh = async () => { setRefreshing(true); await refreshFoods(); setRefreshing(false); };
  const { width } = useWindowDimensions();
  const cw = (width - 52) / 2;
  const list = foods.filter(f => (fl.cat === 'Semua' || f.cat === fl.cat) && disc(f) >= fl.minDisc && (f.name + f.shop).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => fl.sort === 'Diskon terbesar' ? disc(b) - disc(a) : fl.sort === 'Harga terendah' ? a.price - b.price : fl.sort === 'Rating' ? rating(b.shop) - rating(a.shop) : 0);
  const reset = () => { setQ(''); setFl(DEFAULT_FILTERS); };
  return (
    <Screen tab scroll={false}>
      <TopBar navigation={navigation} />
      <T w="b" s={24} c={C.dark}>Makanan sisa hari ini</T>
      <T c={C.muted} style={{ marginBottom: 12 }}>{loading ? 'Memuat makanan di dekatmu…' : `${list.length} makanan dalam radius ${fl.radius < 1 ? '500 m' : fl.radius + ' km'}`}</T>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, height: 50, paddingHorizontal: 14, borderRadius: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.border }}>
          <Ionicons name="search" size={18} color={C.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Cari makanan..." placeholderTextColor="#98A39C" style={{ flex: 1, fontFamily: F.r, color: C.text }} />
          {q ? <Pressable onPress={() => setQ('')}><Ionicons name="close" size={18} color={C.muted} /></Pressable> : null}
        </View>
        <Pressable onPress={() => setSheet(true)} style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="options-outline" size={22} color={C.primary} /></Pressable>
      </View>
      <View style={{ height: 48 }}><ScrollView horizontal showsHorizontalScrollIndicator={false}>{CATS.map(c => <Chip key={c} label={c} active={fl.cat === c} onPress={() => setFl({ ...fl, cat: c })} />)}</ScrollView></View>
      {loading ? <View style={{ marginTop: 8 }}>{[0, 1, 2].map(i => <Skel key={i} h={92} />)}</View> : list.length === 0 ? (
        <Empty icon="search" title="Makanan tidak ditemukan" text={q ? `Kami tidak menemukan “${q}” di sekitarmu. Coba kata kunci lain atau perluas radius.` : 'Tidak ada makanan yang cocok dengan filter ini.'} cta="Lihat Semua Makanan" onPress={reset} />
      ) : (
        <FlatList data={list} numColumns={2} refreshing={refreshing} onRefresh={onRefresh} keyExtractor={f => f.id} columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ paddingBottom: 12 }} renderItem={({ item: f }) => (
          <Pressable onPress={() => navigation.navigate('FoodDetail', { id: f.id })} style={{ width: cw, padding: 8, marginBottom: 12, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: C.border }}>
            <Thumb f={f} size={cw - 18} />
            <T w="b" s={15} c={C.dark} style={{ marginTop: 8 }} numberOfLines={1}>{f.name}</T>
            <T s={12} c={C.muted} numberOfLines={1}>{f.shop} · 500 m</T>
            <Price f={f} s={14} />
          </Pressable>
        )} />
      )}
      <FilterSheet visible={sheet} value={fl} onClose={() => setSheet(false)} onApply={f => { setFl(f); setSheet(false); }} />
    </Screen>
  );
}

export function FoodDetail({ navigation, route }: any) {
  const f = byId(route.params.id);
  const { setQty, cart, favs, toggleFav, stock, clearCart } = useStore();
  const left = stock[f.id] ?? 0;
  const [qty, setLocal] = useState(1);
  const [gone, setGone] = useState(left <= 0);
  const cartShop = Object.keys(cart).map(id => byId(id).shop)[0];
  const guard = (fn: () => void) => {
    if (left <= 0) return setGone(true);
    if (cartShop && cartShop !== f.shop) return Alert.alert('Ganti keranjang?', `Keranjangmu berisi makanan dari ${cartShop}. Satu pesanan hanya untuk satu toko.`, [{ text: 'Batal', style: 'cancel' }, { text: 'Kosongkan & tambah', onPress: () => { clearCart(); fn(); } }]);
    fn();
  };
  const add = () => setQty(f.id, Math.min(left, (cart[f.id] ?? 0) + qty));
  return (
    <Screen
      title={f.name} onBack={() => navigation.goBack()}
      footer={<View style={{ flexDirection: 'row', gap: 12 }}>
        <Btn kind="outline" label="+ Keranjang" style={{ flex: 1 }} onPress={() => guard(() => { add(); Alert.alert('Ditambahkan', `${f.name} masuk ke keranjang.`); })} />
        <Btn label="Beli Sekarang" style={{ flex: 1 }} onPress={() => guard(() => { add(); navigation.navigate('Checkout'); })} />
      </View>}>
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <Thumb f={f} size={220} />
        <Pressable onPress={() => toggleFav(f.id)} style={{ position: 'absolute', right: 0, top: 0 }}><Ionicons name={favs.includes(f.id) ? 'heart' : 'heart-outline'} size={28} color={C.primary} /></Pressable>
      </View>
      <View style={{ alignSelf: 'flex-start', backgroundColor: C.soft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}><T w="b" s={12} c={C.primary}>{f.cat}</T></View>
      <T w="b" s={28} c={C.dark} style={{ marginTop: 8 }}>{f.name}</T>
      <Pressable onPress={() => navigation.navigate('Shop', { name: f.shop })}><T c={C.muted} style={{ marginBottom: 10 }}>oleh <T w="b" c={C.primary}>{f.shop}</T> · ★ {rating(f.shop).toFixed(1)}</T></Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <Price f={f} s={26} />
        <View style={{ backgroundColor: C.orangeSoft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T w="b" s={12} c="#C26A12">Diskon {disc(f)}%</T></View>
      </View>
      <View style={{ backgroundColor: C.soft, borderRadius: 16, padding: 14, gap: 6, marginBottom: 16 }}>
        <T>📍 500 m dari lokasi kamu</T><T>⏰ Tutup dalam <T w="b">2 jam</T></T>
      </View>
      <T w="b" s={17} c={C.dark}>Deskripsi</T>
      <T c={C.muted} style={{ marginVertical: 6 }}>{f.desc}</T>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
        <T c={left ? C.muted : '#A33A2E'}>{left ? `Stok: ${left} porsi` : 'Stok habis'}</T>
        <Stepper q={qty} onChange={n => setLocal(Math.min(Math.max(left, 1), Math.max(1, n)))} />
      </View>
      <SoldOut visible={gone} name={f.name} shop={f.shop} onClose={() => setGone(false)} onSimilar={() => { setGone(false); navigation.navigate('Main', { screen: 'Katalog' }); }} />
    </Screen>
  );
}

export function Cart({ navigation }: any) {
  const { cart, setQty, sub, saved, fee, count } = useStore();
  const ids = Object.keys(cart);
  return (
    <Screen tab footer={ids.length ? (
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <View><T s={12} c={C.muted}>Total</T><T w="b" s={20} c={C.primary}>{rp(sub + fee)}</T></View>
        <Btn label="Checkout" onPress={() => navigation.navigate('Checkout')} style={{ flex: 1 }} />
      </View>) : undefined}>
      <T w="b" s={24} c={C.dark} style={{ marginBottom: 14 }}>Keranjang</T>
      {ids.length === 0 ? <Empty icon="cart-outline" title="Keranjangmu masih kosong" text="Yuk, selamatkan makanan dan hemat uangmu hari ini." cta="Cari Makanan" onPress={() => navigation.navigate('Katalog')} /> : <>
        {ids.map(id => { const f = byId(id); return (
          <Card key={id} style={{ flexDirection: 'row', gap: 12, padding: 10 }}>
            <Thumb f={f} size={76} />
            <View style={{ flex: 1, justifyContent: 'space-between' }}>
              <View><T w="b" s={16} c={C.dark}>{f.name}</T><T s={12} c={C.muted}>{f.shop}</T></View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T w="b" c={C.primary}>{rp(f.price * cart[id])}</T><Stepper q={cart[id]} onChange={n => setQty(id, Math.min(f.stock, n))} /></View>
            </View>
          </Card>); })}
        <Card>
          <T w="b" s={16} c={C.dark} style={{ marginBottom: 10 }}>Ringkasan Belanja</T>
          {[[`Subtotal (${count} item)`, rp(sub)], ['Biaya layanan', rp(fee)], ['Hemat dari diskon', '- ' + rp(saved)]].map(([a, b]) => (
            <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}><T c={a.startsWith('Hemat') ? C.primary : C.muted}>{a}</T><T c={a.startsWith('Hemat') ? C.primary : C.muted}>{b}</T></View>))}
          <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T w="b">Total</T><T w="b" s={20} c={C.primary}>{rp(sub + fee)}</T></View>
        </Card>
      </>}
    </Screen>
  );
}

export function Orders({ navigation }: any) {
  const { orders, refreshOrders } = useStore();
  useFocusEffect(React.useCallback(() => { refreshOrders(); const t = setInterval(refreshOrders, 10000); return () => clearInterval(t); }, []));
  const [tab, setTab] = useState('Semua');
  const list = orders.filter(o => tab === 'Semua' || (tab === 'Selesai' ? o.status === 'Selesai' : o.status === 'Berlangsung' || o.status === 'Menunggu pembayaran'));
  return (
    <Screen tab>
      <T w="b" s={24} c={C.dark} style={{ marginBottom: 12 }}>Pesanan Saya</T>
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>{['Semua', 'Berlangsung', 'Selesai'].map(t => <Chip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />)}</View>
      {list.length === 0 ? <Empty icon="receipt-outline" title="Belum ada pesanan" text="Pesanan yang kamu buat akan muncul di sini." cta="Mulai Pesan" onPress={() => navigation.navigate('Katalog')} /> : list.map(o => <OrderCard key={o.no} o={o} onPress={() => navigation.navigate('OrderDetail', { no: o.no })} />)}
    </Screen>
  );
}
const OrderCard = ({ o, onPress }: { o: any; onPress: () => void }) => {
  const [bg, fg] = statusStyle(o.status);
  return (
    <Pressable onPress={onPress}>
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1 }}><T w="b" c={C.dark}>{o.no}</T><T s={12} c={C.muted}>{byId(o.items[0].id).name}{o.items.length > 1 ? ` +${o.items.length - 1} lainnya` : ''}</T><T w="b" c={C.primary}>{rp(o.total)}</T></View>
        <View style={{ backgroundColor: bg, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><T w="b" s={12} c={fg}>{o.status}</T></View>
      </Card>
    </Pressable>
  );
};

export function Profile({ navigation }: any) {
  const { user, orders, logout } = useStore();
  const [tab, setTab] = useState('Semua');
  const done = orders.filter(o => o.status !== 'Dibatalkan' && o.status !== 'Menunggu pembayaran');
  const saved = done.reduce((a, o) => a + o.items.reduce((s, i) => s + (byId(i.id).old - byId(i.id).price) * i.qty, 0), 0);
  const portions = done.reduce((a, o) => a + o.items.reduce((s, i) => s + i.qty, 0), 0);
  const hist = orders.filter(o => tab === 'Semua' || (tab === 'Selesai' ? o.status === 'Selesai' : o.status === 'Berlangsung' || o.status === 'Menunggu pembayaran')).slice(0, 3);
  return (
    <Screen tab>
      <Card style={{ alignItems: 'center' }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: '#2E8B57', alignItems: 'center', justifyContent: 'center' }}><T w="b" s={36} c="#fff">{(user?.name ?? 'S')[0].toUpperCase()}</T></View>
        <T w="b" s={20} c={C.dark} style={{ marginTop: 8 }}>{user?.name ?? 'Tamu'}</T><T c={C.muted}>{user?.email}</T>
        <View style={{ flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-around', marginVertical: 16 }}>
          {[[String(orders.length), 'Pesanan'], [rp(saved), 'Dihemat'], [String(portions), 'Porsi']].map(([a, b]) => <View key={b} style={{ alignItems: 'center' }}><T w="b" s={17} c={C.primary}>{a}</T><T s={12} c={C.muted}>{b}</T></View>)}
        </View>
        <Btn kind="outline" label="Edit Profil" onPress={() => navigation.navigate('EditProfile')} style={{ alignSelf: 'stretch' }} />
      </Card>
      <T w="b" s={20} c={C.dark} style={{ marginBottom: 8 }}>Riwayat Pesanan</T>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>{['Semua', 'Berlangsung', 'Selesai'].map(t => <Chip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />)}</View>
      {hist.length === 0 ? <T c={C.muted} style={{ marginBottom: 14 }}>Belum ada pesanan.</T> : hist.map(o => <OrderCard key={o.no} o={o} onPress={() => navigation.navigate('OrderDetail', { no: o.no })} />)}
      <Card style={{ paddingVertical: 4 }}>
        <ListRow icon="heart-outline" label="Favorit" onPress={() => navigation.navigate('Favorites')} />
        <ListRow icon="location-outline" label="Kelola alamat" onPress={() => navigation.navigate('Addresses')} />
        <ListRow icon="help-circle-outline" label="Bantuan" onPress={() => navigation.navigate('Help')} />
        <ListRow icon="lock-closed-outline" label="Privasi dan data saya" onPress={() => navigation.navigate('PrivacyData')} />
        <ListRow icon="document-text-outline" label="Syarat dan ketentuan" onPress={() => navigation.navigate('Terms')} />
        <ListRow icon="shield-checkmark-outline" label="Kebijakan privasi" onPress={() => navigation.navigate('Privacy')} />
      </Card>
      <Btn kind="outline" label="Keluar" onPress={() => confirmLogout(navigation, logout)} />
    </Screen>
  );
}

const Tab = createBottomTabNavigator();
const ICON: Record<string, [any, any]> = { Beranda: ['home', 'home-outline'], Katalog: ['search', 'search-outline'], Keranjang: ['cart', 'cart-outline'], Pesanan: ['receipt', 'receipt-outline'], Profil: ['person', 'person-outline'] };
export function MainTabs() {
  const { count } = useStore();
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false, tabBarActiveTintColor: C.primary, tabBarInactiveTintColor: C.muted,
      tabBarLabelStyle: { fontFamily: F.s, fontSize: 11 },
      tabBarIcon: ({ focused, color, size }) => <Ionicons name={ICON[route.name][focused ? 0 : 1]} size={size} color={color} />,
    })}>
      <Tab.Screen name="Beranda" component={Home} />
      <Tab.Screen name="Katalog" component={Catalog} />
      <Tab.Screen name="Keranjang" component={Cart} options={{ tabBarBadge: count || undefined }} />
      <Tab.Screen name="Pesanan" component={Orders} />
      <Tab.Screen name="Profil" component={Profile} />
    </Tab.Navigator>
  );
}
