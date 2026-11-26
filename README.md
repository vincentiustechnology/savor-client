# Savor Client (Expo + React Native + TypeScript)

## Menjalankan
1. Install Node.js LTS, lalu di folder ini jalankan: `npm install`
2. `npx expo start` (jika HP tidak bisa tersambung: `npx expo start --tunnel`)
3. Install **Expo Go** di HP, lalu scan QR (Android: dari dalam Expo Go, iPhone: dari Kamera).

## Struktur
- `App.tsx` navigasi + font
- `src/theme.ts` warna/font, `src/data.ts` data dummy, `src/store.tsx` state (keranjang, pesanan)
- `src/ui.tsx` komponen bersama
- `src/screens/` Auth, Main (tab), Checkout

## Fitur
Alur lengkap client: splash, onboarding, daftar/masuk, lupa sandi (OTP), lokasi, katalog + filter, detail, toko, ulasan,
keranjang, checkout, pembayaran, status pesanan (QR/PIN), batal, komplain, favorit, notifikasi, bantuan, alamat, profil.
Data masih dummy (di memori). Google login, OTP, pembayaran, unggah foto belum tersambung ke server.
Untuk demo: pesanan berstatus "Berlangsung" punya tombol "Tandai selesai (demo)" agar ulasan/komplain bisa dicoba.

## Backend
Aplikasi ini memakai backend Node.js (folder `savor-backend`). Jalankan backend lebih dulu, lalu atur alamat server di aplikasi:
halaman Masuk → "Atur alamat server (developer)". Lihat README backend untuk 3 cara menyambung (USB, Wi-Fi, tunnel).
Setelah `npm install` ulang (ada paket baru: async-storage dan expo-constants), jalankan `npx expo start -c`.

## Perubahan terkait aplikasi merchant
- Satu pesanan hanya untuk satu toko: menambah makanan dari toko lain akan menawarkan mengosongkan keranjang.
- Status pesanan mengikuti merchant (diterima, disiapkan, siap diambil, selesai, tidak diambil) dan diperbarui otomatis.
- Kode pengambilan sekarang 6 digit; tunjukkan ke merchant.

## Keamanan dan privasi (UU PDP)
- Token login disimpan di Keychain/Keystore (`expo-secure-store`). Setelah memperbarui, semua pengguna perlu masuk ulang sekali.
- Pendaftaran wajib menyetujui Syarat, Kebijakan Privasi, dan konfirmasi usia 18+. Jika versi dokumen berubah, aplikasi meminta persetujuan ulang.
- Profil → **Privasi dan data saya**: unduh data, keluar dari semua perangkat, hapus akun.
- Ganti kata sandi dari profil kini meminta kata sandi saat ini dan mengeluarkan perangkat lain.
- Teks Syarat dan Kebijakan Privasi masih **draf**; bagian `[ ]` harus diisi dan disahkan sebelum rilis.
