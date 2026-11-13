# Spendly - Sistem Manajemen Tagihan & Hunian Apartemen 🏢✨

Aplikasi portal penghuni apartemen berbasis web modern yang terintegrasi dengan **Supabase**, siap di-deploy ke **Vercel**, dan dikelola menggunakan **GitHub**.

---

## 📸 Tampilan & Inspirasi Desain
Desain mengadopsi estetika hangat dan elegan (*Veloura Residence / Spendly*) dengan palet warna beige, krem, dan emas kecokelatan (*warm gold/brown*), kartu kaca (*glassmorphism*), dan animasi halus.

---

## 🚀 Fitur Utama Penghuni

1. **🔐 Halaman Login Penghuni**
   - Mendukung autentikasi via Supabase Auth & Google OAuth.
   - Dilengkapi *Demo Mode* cepat (`demo@spendly.id` / sembarang password).

2. **📊 Dashboard Penghuni (Overview)**
   - Banner total tagihan jatuh tempo bulan berjalan dengan tombol *Bayar Sekarang*.
   - Rincian Informasi Unit (Pemilik, Unit, Tipe Kamar, Pengelola).
   - Kartu cepat tagihan: Listrik, Air, IPL, dan Parkir.
   - Pengumuman pemeliharaan gedung terkini.
   - Histori pembayaran terakhir berstatus *Lunas*.

3. **💳 Halaman Tagihan & Virtual Account (VA)**
   - Rincian breakdown setiap komponen tagihan.
   - Indikator perbandingan pemakaian (misal: Listrik naik +4.3% dari bulan lalu).
   - **Fitur Pembayaran Virtual Account (VA)** interaktif:
     - Pilihan bank: BCA, Mandiri, BNI, BRI.
     - Nomor VA unik dengan tombol salin otomatis (*one-click copy*).
     - Tombol simulasi pelunasan langsung untuk demonstrasi aplikasi.

4. **📈 Riwayat & Grafik Pemakaian Utilitas (Recharts)**
   - Grafik area interaktif total tagihan 6 bulan terakhir.
   - **Grafik Bar pembanding pemakaian Listrik (kWh)** dari bulan ke bulan (bisa melihat kenaikan konsumsi energi).
   - **Grafik Bar pembanding pemakaian Air (m³)**.
   - Tabel riwayat transaksi beserta tombol unduh bukti bayar.

5. **🔧 Info Apartemen & Jadwal Maintenance**
   - Profil gedung dan kontak darurat 24 jam (Security, Engineering, CS).
   - Pengumuman resmi terjadwal (pemeliharaan lift, cuci tangki air, pemadaman listrik berkala).
   - Formulir lapor kendala / request teknisi langsung ke pihak pengelola.

6. **🛵 Notifikasi Paket & Pesanan Makanan (GoFood & ShopeeFood)**
   - Notifikasi pesanan makanan yang telah sampai di meja concierge/lobby (*Driver menunggu di lobby*).
   - Notifikasi paket kurir belanja online (JNE, SiCepat, Shopee, Tokopedia).
   - Tombol konfirmasi pengambilan barang oleh penghuni.
   - Fitur simulasi kiriman baru tiba.

---

## 🛠️ Stack Teknologi

- **Framework**: [Next.js 14+](https://nextjs.org/) (App Router, React 18, TypeScript)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + PostCSS
- **Animasi**: [Framer Motion](https://www.framer.com/motion/)
- **Visualisasi Data**: [Recharts](https://recharts.org/)
- **Icon**: [Lucide React](https://lucide.dev/)
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL + RLS)
- **Deployment**: [Vercel](https://vercel.com/)
- **Version Control**: [GitHub](https://github.com/)

---

## 📦 Panduan Menjalankan di Lokal (Localhost)

1. **Masuk ke direktori project**:
   ```bash
   cd spendly-app
   ```

2. **Install dependensi**:
   ```bash
   npm install
   ```

3. **Jalankan development server**:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---

## 🗄️ Setup Database Supabase

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka menu **SQL Editor** di sidebar Supabase.
3. Buka file `supabase-schema.sql` pada repository ini, salin seluruh kodenya, dan jalankan (*Run*) di SQL Editor Supabase.
4. Salin kredensial API dari **Project Settings > API**:
   - `Project URL`
   - `anon public key`
5. Buat file `.env.local` di root project:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

---

## 🐙 Panduan Push ke GitHub

1. Buat repository baru di [GitHub](https://github.com/new), beri nama misalnya `spendly-apartemen`.
2. Di terminal komputer Anda:
   ```bash
   git init
   git add .
   git commit -m "feat: inisialisasi spendly apartemen portal penghuni"
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/spendly-apartemen.git
   git push -u origin main
   ```

---

## ⚡ Panduan Deploy ke Vercel

1. Buka [Vercel Dashboard](https://vercel.com/dashboard).
2. Klik **Add New... > Project**.
3. Hubungkan akun GitHub Anda dan pilih repository `spendly-apartemen`.
4. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL` : URL Supabase Anda
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` : Anon key Supabase Anda
5. Klik **Deploy**! Website Anda akan aktif dalam 1-2 menit di domain `https://spendly-apartemen.vercel.app`.
