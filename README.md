# 🌸 Bioaqua POS — Panduan Setup Lengkap

Aplikasi Point of Sale (POS) untuk toko skincare Bioaqua berbasis **Next.js 14**, **SQLite (via Prisma)**, dan **NextAuth**.

---

## 🗂️ Struktur Folder

```
bioaqua-pos/
├── prisma/
│   ├── schema.prisma        # Skema database
│   ├── seed.ts              # Data awal (produk, user, kategori)
│   └── dev.db               # File SQLite (dibuat otomatis)
├── public/
│   └── images/              # ← LETAKKAN FOTO PRODUK DI SINI
│       ├── cleanser_pink.jpeg
│       ├── toner_pink.jpeg
│       ├── sunscreen__pink.jpeg
│       ├── night_cream_pink.jpeg
│       ├── cleanser_hijau.jpeg
│       ├── toner_hijau.jpeg
│       ├── sunscreen_hijau.jpeg
│       └── night_cream_hijau.jpeg
├── src/
│   ├── app/
│   │   ├── (app)/           # Halaman yang butuh login
│   │   │   ├── layout.tsx   # Layout dengan sidebar
│   │   │   ├── dashboard/   # Halaman dashboard
│   │   │   ├── pos/         # Halaman kasir utama
│   │   │   ├── products/    # Manajemen produk
│   │   │   └── transactions/ # Riwayat transaksi
│   │   ├── api/             # API routes
│   │   │   ├── auth/        # NextAuth
│   │   │   ├── products/    # CRUD produk
│   │   │   ├── categories/  # Kategori
│   │   │   └── transactions/ # Transaksi
│   │   ├── login/           # Halaman login
│   │   ├── layout.tsx       # Root layout
│   │   ├── page.tsx         # Redirect ke /pos
│   │   ├── providers.tsx    # SessionProvider
│   │   └── globals.css      # CSS global
│   ├── components/
│   │   ├── layout/
│   │   │   └── Sidebar.tsx  # Navigasi samping
│   │   ├── pos/
│   │   │   └── CheckoutModal.tsx  # Modal pembayaran
│   │   └── products/
│   │       └── ProductModal.tsx   # Modal tambah/edit produk
│   ├── hooks/
│   │   └── useCart.ts       # State keranjang (Zustand)
│   ├── lib/
│   │   ├── auth.ts          # Konfigurasi NextAuth
│   │   ├── prisma.ts        # Prisma client
│   │   └── utils.ts         # Fungsi helper
│   └── types/
│       └── index.ts         # TypeScript types
├── .env                     # Environment variables
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 🚀 Cara Setup (Step by Step)

### Step 1 — Pastikan Node.js sudah terinstall

```bash
node --version   # Minimal v18
npm --version
```

### Step 2 — Masuk ke folder project

```bash
cd bioaqua-pos
```

### Step 3 — Install semua dependencies

```bash
npm install
```

### Step 4 — Copy foto produk

Salin semua foto produk ke folder `public/images/`:

```
public/images/cleanser_pink.jpeg
public/images/toner_pink.jpeg
public/images/sunscreen__pink.jpeg    ← perhatikan double underscore
public/images/night_cream_pink.jpeg
public/images/cleanser_hijau.jpeg
public/images/toner_hijau.jpeg
public/images/sunscreen_hijau.jpeg
public/images/night_cream_hijau.jpeg
public/images/bioaqua_gabungan_pink.jpeg
public/images/bioaqua_gabungan_hijau.jpeg
```

### Step 5 — Setup database

```bash
# Buat file database dan jalankan migration
npx prisma migrate dev --name init

# Isi data awal (produk, user, kategori)
npm run db:seed
```

### Step 6 — Jalankan aplikasi

```bash
npm run dev
```

Buka browser: **http://localhost:3000**

---

## 👤 Akun Login

| Role  | Email                | Password    |
|-------|----------------------|-------------|
| Admin | admin@bioaqua.com    | admin123    |
| Kasir | kasir@bioaqua.com    | cashier123  |

---

## ✨ Fitur Aplikasi

### 🛒 Kasir (POS)
- Tampilkan produk dengan foto
- Filter berdasarkan kategori (Pink / Green)
- Cari produk
- Keranjang belanja real-time
- Pembayaran: Tunai, Transfer, QRIS
- Hitung kembalian otomatis
- Diskon per transaksi
- Stok berkurang otomatis

### 📊 Dashboard
- Pendapatan hari ini & bulan ini
- Jumlah transaksi
- Produk stok menipis
- Tabel transaksi terbaru

### 📦 Manajemen Produk (Admin)
- Lihat semua produk + stok
- Tambah / Edit / Nonaktifkan produk
- Badge stok menipis (< 10)

### 🧾 Riwayat Transaksi
- Semua transaksi dengan detail
- Expand untuk lihat item
- Informasi kembalian

---

## 🛠️ Perintah Berguna

```bash
npm run dev          # Mode development
npm run build        # Build production
npm run db:studio    # Buka Prisma Studio (GUI database)
npm run db:seed      # Isi ulang data awal
npm run db:reset     # Reset & seed ulang database
```

---

## 🔧 Kustomisasi

### Ubah Harga Produk
Edit file `prisma/seed.ts` → bagian `pinkProducts` atau `greenProducts`, ubah nilai `price`.
Setelah itu jalankan `npm run db:reset`.

### Tambah Produk Baru
Login sebagai admin → menu Produk → Tambah Produk.

### Ganti Logo/Nama Toko
Edit `src/components/layout/Sidebar.tsx` dan `src/app/layout.tsx`.
