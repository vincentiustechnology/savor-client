import React, { createContext, useContext, useRef, useState, ReactNode } from 'react';
import { Food, FOODS, setFoods, byId } from './data';
import { api, ApiError, initApi, setToken, getToken, orderPath } from './api';

export type Status = 'Menunggu pembayaran' | 'Berlangsung' | 'Selesai' | 'Dibatalkan' | 'Tidak diambil';
export type Order = { no: string; items: { id: string; qty: number }[]; total: number; status: Status; pin: string; pickup: string; reason?: string; reviewed?: boolean; stage?: 'baru' | 'disiapkan' | 'siap' };
export type User = { name: string; email: string; phone: string } | null;
export type Address = { id: string; label: string; name: string; phone: string; address: string; note: string; main: boolean };
export type Complaint = { id: string; order: string; type: string; text: string; email: string; status?: string };
export type ToastKind = 'ok' | 'info' | 'err' | 'warn';
type Session = 'ok' | 'consent' | 'none' | 'offline';

type S = {
  user: User;
  foods: Food[]; foodsLoaded: boolean; refreshFoods: () => Promise<void>;
  restoreSession: () => Promise<Session>;
  login: (email: string, password: string) => Promise<false | 'ok' | 'consent'>;
  register: (d: { name: string; phone: string; email: string; password: string; consent: Record<string, boolean> }) => Promise<false | 'ok'>;
  logout: () => Promise<void>; logoutAll: () => Promise<void>;
  legalRequired: string[]; acceptConsents: (consent: Record<string, boolean>) => Promise<boolean>;
  exportData: (password: string) => Promise<object | null>; deleteAccount: (password: string) => Promise<boolean>;
  requestOtp: (email: string) => Promise<{ devCode?: string } | null>;
  verifyOtp: (email: string, code: string) => Promise<string | null>;
  resetPassword: (resetToken: string, password: string) => Promise<boolean>;
  updateProfile: (d: { name: string; email: string; phone: string }) => Promise<boolean>;
  changePassword: (current: string, password: string) => Promise<boolean>;
  cart: Record<string, number>; setQty: (id: string, q: number) => void;
  stock: Record<string, number>;
  favs: string[]; toggleFav: (id: string) => void;
  orders: Order[]; refreshOrders: () => Promise<void>; clearCart: () => void;
  placeOrder: (d: { pickup: string; method: string; note: string; name: string; phone: string }) => Promise<Order | null>;
  payOrder: (no: string) => Promise<boolean>; cancelOrder: (no: string, reason: string) => Promise<boolean>; completeOrder: (no: string) => Promise<boolean>;
  addresses: Address[]; saveAddress: (a: Address) => Promise<boolean>; deleteAddress: (id: string) => Promise<boolean>; makeMain: (id: string) => Promise<boolean>;
  addReview: (no: string, stars: number, text: string) => Promise<boolean>;
  complaints: Complaint[]; addComplaint: (c: { order: string; type: string; text: string; email: string }) => Promise<Complaint | null>;
  toast: { title: string; msg: string; kind: ToastKind } | null; showToast: (title: string, msg: string, kind?: ToastKind) => void;
  sub: number; saved: number; count: number; fee: number;
};
const Ctx = createContext<S>(null as unknown as S);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [legalRequired, setLegalRequired] = useState<string[]>([]);
  const [foods, setFoodsState] = useState<Food[]>([]);
  const [foodsLoaded, setLoaded] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [favs, setFavs] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [toast, setToast] = useState<S['toast']>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = (title: string, msg: string, kind: ToastKind = 'ok') => {
    setToast({ title, msg, kind }); if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  };
  const stock = Object.fromEntries(foods.map(f => [f.id, f.stock]));

  /** Jalankan aksi API; jika gagal tampilkan toast dan kembalikan null. */
  async function run<T>(fn: () => Promise<T>): Promise<T | null> {
    try { return await fn(); } catch (e) {
      const err = e instanceof ApiError ? e : null;
      if (err?.status === 409) refreshFoods();
      showToast(err?.status === 0 ? 'Tidak ada koneksi' : 'Gagal', err?.message ?? 'Terjadi kesalahan. Coba lagi.', 'err');
      return null;
    }
  }
  const applyFoods = (f: Food[]) => { setFoods(f); setFoodsState(f); setLoaded(true); };
  async function refreshOrders() { try { setOrders(await api<Order[]>('/orders')); } catch { /* biarkan data lama */ } }
  const clearCart = () => setCart({});
  async function refreshFoods() { try { applyFoods(await api<Food[]>('/foods')); } catch { /* biarkan data lama */ } }
  const reloadAddresses = async () => setAddresses(await api<Address[]>('/addresses'));
  const putOrder = (o: Order) => setOrders(list => (list.some(x => x.no === o.no) ? list.map(x => (x.no === o.no ? o : x)) : [o, ...list]));

  async function loadAll() {
    const [me, f, fv, ad, od, cm] = await Promise.all([
      api<NonNullable<User> & { legal: { required: string[] } }>('/me'), api<Food[]>('/foods'), api<string[]>('/favorites'),
      api<Address[]>('/addresses'), api<Order[]>('/orders'), api<Complaint[]>('/complaints'),
    ]);
    setUser({ name: me.name, email: me.email, phone: me.phone }); setLegalRequired(me.legal.required); applyFoods(f); setFavs(fv); setAddresses(ad); setOrders(od); setComplaints(cm);
    return me.legal.required;
  }
  async function restoreSession(): Promise<Session> {
    await initApi();
    if (!getToken()) return 'none';
    try { return (await loadAll()).length ? 'consent' : 'ok'; } catch (e) {
      if (e instanceof ApiError && e.status === 401) { await setToken(null); return 'none'; }
      return 'offline';
    }
  }
  const authFlow = async (path: string, body: object): Promise<false | 'ok' | 'consent'> => {
    const r = await run(async () => {
      const t = await api<{ token: string }>(path, { method: 'POST', body });
      await setToken(t.token); return (await loadAll()).length ? ('consent' as const) : ('ok' as const);
    });
    return r ?? false;
  };
  const login = (email: string, password: string) => authFlow('/auth/login', { email, password });
  const register = async (d: Parameters<S['register']>[0]): Promise<false | 'ok'> => (await authFlow('/auth/register', d)) ? 'ok' : false;
  const clearLocal = async () => { await setToken(null); setUser(null); setCart({}); setFavs([]); setOrders([]); setAddresses([]); setComplaints([]); setLegalRequired([]); };
  const logout = async () => { if (getToken()) { try { await api('/auth/logout', { method: 'POST' }); } catch { /* tetap keluar di perangkat ini */ } } await clearLocal(); };
  const logoutAll = async () => { try { await api('/auth/logout-all', { method: 'POST' }); } catch { /* abaikan */ } await clearLocal(); };
  const acceptConsents = async (consent: Record<string, boolean>) => { const r = await run(() => api<{ required: string[] }>('/me/consents', { method: 'POST', body: { consent } })); if (r) setLegalRequired(r.required); return !!r && r.required.length === 0; };
  const exportData = (password: string) => run(() => api<object>('/me/export', { method: 'POST', body: { password } }));
  const deleteAccount = async (password: string) => { const r = await run(() => api('/me', { method: 'DELETE', body: { password } })); if (r) await clearLocal(); return !!r; };

  const requestOtp = (email: string) => run(() => api<{ devCode?: string }>('/auth/forgot', { method: 'POST', body: { email } }));
  const verifyOtp = async (email: string, code: string) => (await run(() => api<{ resetToken: string }>('/auth/verify-otp', { method: 'POST', body: { email, code } })))?.resetToken ?? null;
  const resetPassword = async (resetToken: string, password: string) => !!(await run(() => api('/auth/reset', { method: 'POST', body: { resetToken, password } })));
  const updateProfile = async (d: { name: string; email: string; phone: string }) => { const r = await run(() => api<NonNullable<User>>('/me', { method: 'PUT', body: d })); if (r) setUser(r); return !!r; };
  const changePassword = async (currentPassword: string, password: string) => !!(await run(() => api('/me/password', { method: 'PUT', body: { currentPassword, password } })));

  const setQty = (id: string, q: number) => setCart(c => { const n = { ...c }; if (q <= 0) delete n[id]; else n[id] = Math.min(q, stock[id] ?? q); return n; });
  const toggleFav = async (id: string) => {
    const has = favs.includes(id);
    setFavs(f => (has ? f.filter(x => x !== id) : [...f, id]));
    showToast(has ? 'Dihapus dari favorit' : 'Disimpan ke favorit', `${byId(id).name} ${has ? 'dihapus dari' : 'ditambahkan ke'} favorit.`, 'info');
    const r = await run(() => api(`/favorites/${id}`, { method: has ? 'DELETE' : 'PUT' }));
    if (!r) setFavs(f => (has ? [...f, id] : f.filter(x => x !== id)));
  };

  const lines = Object.entries(cart).map(([id, q]) => ({ f: byId(id), q }));
  const sub = lines.reduce((a, l) => a + l.f.price * l.q, 0);
  const saved = lines.reduce((a, l) => a + (l.f.old - l.f.price) * l.q, 0);
  const count = lines.reduce((a, l) => a + l.q, 0);
  const fee = count ? 2000 : 0;

  const placeOrder = async (d: { pickup: string; method: string; note: string; name: string; phone: string }) => {
    const items = Object.entries(cart).map(([foodId, qty]) => ({ foodId, qty }));
    const o = await run(() => api<Order>('/orders', { method: 'POST', body: { ...d, items } }));
    if (o) { putOrder(o); setCart({}); refreshFoods(); }
    return o;
  };
  const orderAction = async (no: string, action: string, body?: object) => {
    const o = await run(() => api<Order>(`/orders/${orderPath(no)}/${action}`, { method: 'POST', body }));
    if (o) { putOrder(o); if (action === 'cancel') refreshFoods(); }
    return !!o;
  };
  const payOrder = (no: string) => orderAction(no, 'pay');
  const cancelOrder = (no: string, reason: string) => orderAction(no, 'cancel', { reason });
  const completeOrder = (no: string) => orderAction(no, 'complete');
  const addReview = (no: string, stars: number, text: string) => orderAction(no, 'review', { stars, text });
  const addComplaint = async (c: { order: string; type: string; text: string; email: string }) => {
    const r = await run(() => api<Complaint>(`/orders/${orderPath(c.order)}/complaint`, { method: 'POST', body: c }));
    if (r) setComplaints(l => [r, ...l]);
    return r;
  };

  const addrAction = async (fn: () => Promise<unknown>) => { const r = await run(async () => { await fn(); await reloadAddresses(); return true; }); return !!r; };
  const saveAddress = (a: Address) => addrAction(() => api(a.id ? `/addresses/${a.id}` : '/addresses', { method: a.id ? 'PUT' : 'POST', body: a }));
  const deleteAddress = (id: string) => addrAction(() => api(`/addresses/${id}`, { method: 'DELETE' }));
  const makeMain = (id: string) => addrAction(() => api(`/addresses/${id}/main`, { method: 'PUT' }));

  return (
    <Ctx.Provider value={{ user, foods, foodsLoaded, refreshFoods, restoreSession, login, register, logout, logoutAll, legalRequired, acceptConsents, exportData, deleteAccount, requestOtp, verifyOtp, resetPassword, updateProfile, changePassword, cart, setQty, stock, favs, toggleFav, orders, refreshOrders, clearCart, placeOrder, payOrder, cancelOrder, completeOrder, addresses, saveAddress, deleteAddress, makeMain, addReview, complaints, addComplaint, toast, showToast, sub, saved, count, fee }}>
      {children}
    </Ctx.Provider>
  );
}
