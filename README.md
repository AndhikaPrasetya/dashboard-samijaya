# Dashboard Operasional Distributor Kerupuk

Aplikasi pencatatan operasional harian distributor kerupuk — pengganti prototipe HTML (`prototipe-dashboard-kerupuk.html`) menjadi sistem sungguhan.

**Stack:** Next.js 14 (App Router, TypeScript) · PostgreSQL · Prisma · Tailwind CSS · Docker Compose

## Cara jalan (paling cepat — Docker)

```bash
docker compose up -d --build
```

Buka **http://localhost:3000**. Database PostgreSQL ikut jalan di container `db`, dan migration dijalankan otomatis saat aplikasi start.

Seed data contoh (17 transaksi per ≤ 9 Nov 2026) dijalankan manual sekali:

```bash
docker compose exec app sh -c "DATABASE_URL=postgresql://kerupuk:kerupuk@db:5432/kerupuk node -e \"$(cat prisma/seed.mjs)\"" # ← lihat cara di bawah
```

Cara seed yang praktis — dari komputer host (butuh Node + koneksi ke localhost:5432 yang sudah diekspos):

```bash
npx prisma db seed   # belum diset → pakai perintah berikut
node prisma/seed.mjs   # DATABASE_URL=.env (localhost:5432)
```

Matikan semuanya:

```bash
docker compose down          # stop (data volume tetap)
docker compose down -v       # stop + hapus data
```

## Cara jalan (mode development)

```bash
docker compose up -d db                 # nyalakan PostgreSQL saja
npx prisma generate                     # wajib setiap install (npm 11 blokir install-scripts)
npx prisma migrate dev --name init      # buat tabel
node prisma/seed.mjs                    # data contoh (opsional)
npm run dev                             # http://localhost:3000
```

## Struktur menu

```
Dashboard            KPI stok + piutang + catatan hari ini
Hari Ini             Kartu ringkasan per kategori (netral, bukan checklist)
OPERASIONAL
  Penggorengan       Upah Rp29.000/kwintal dibagi rata ke pekerja hadir
  Pembungkusan       Hasil bungkus per orang
  Pengambilan        Pedagang ambil → piutang bertambah
  Setoran            Setoran pedagang → piutang berkurang
INVENTORY
  Stok Gudang        Posisi stok, pergerakan, riwayat pembelian (+ catat pembelian)
DATA & LAPORAN
  Pedagang & Piutang Saldo per pedagang + terima setoran
  Laporan            Rekap harian 60 hari terakhir
  Master Data        Supplier · Pedagang · Pekerja goreng · Pembungkus
```

Prinsip: **menu = kategori penyimpanan informasi, bukan daftar tugas** — tidak ada nomor urut, tidak ada tanda selesai; pengguna yang menentukan apa yang dicatat.

## Aturan bisnis

| Aturan | Nilai |
|---|---|
| 1 kwintal | 100 kg |
| Upah goreng | Rp29.000/kwintal, dibagi rata ke pekerja hadir (jumlah bebas) |
| Makan | Rp12.000/orang/hari (saat goreng) |
| Air minum | Rp6.000/orang/hari (saat goreng) |
| Piutang | Total pengambilan − total setoran |
| Harga jual | Kerupuk Rp2.000 & Rp5.000 per bungkus |
| Setoran | Boleh sebagian/penuh; melebihi saldo perlu konfirmasi |
| Riwayat transaksi | Immutable — tidak bisa diubah/dihapus |
| Stok | Dihitung dari jumlah pergerakan (tanpa tabel snapshot) |

Validasi server-side: jumlah goreng ≤ stok mentah, berat bungkus ≤ stok matang, pengambilan ≤ stok terbungkus. Master data yang sudah dipakai transaksi tidak bisa dihapus (HTTP 409).

## Struktur kode

```
prisma/schema.prisma        Supplier, Pekerja, Pembungkus, Pedagang + 5 model transaksi
prisma/seed.mjs             Data contoh (stok mentah 1.350 kg · matang 134 kg · terbungkus 40)
lib/format.ts               Rupiah (id-ID), tanggal, konstanta upah
lib/data.ts                 Semua query server (stok, piutang, rekap)
lib/validations.ts          Skema zod untuk API
app/(halaman)               10 halaman server component
app/api/*                   Route handler POST/DELETE dengan validasi & batas stok
components/forms.tsx        Dialog pencatatan (kalkulasi live seperti prototipe)
components/AppShell.tsx     Sidebar responsif + topbar
```

Dokumentasi produk lengkap: `PRD_Dashboard_Distributor_Kerupuk.pdf` (v1.2) dan prototipe interaktif `../prototipe-dashboard-kerupuk.html`.
