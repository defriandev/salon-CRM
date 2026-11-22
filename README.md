# AestheticCRM — Vertical CRM & Online Booking untuk Klinik Kecantikan / Skincare

AestheticCRM adalah sistem Multi-Tenant Vertical CRM & Online Booking yang dirancang khusus untuk klinik estetika, dermatologi, dan skincare di Indonesia. Dilengkapi dengan algoritma penjadwalan anti-bentrok, pencatatan rekam medis pasca-treatment instan, serta integrasi follow-up WhatsApp berkala.

---

## 🛠️ Tech Stack
- **Framework:** Next.js 14 (App Router) + TypeScript (Strict Mode)
- **Styling:** Tailwind CSS (Modern aesthetic clinic theme: Soft Rose & Emerald)
- **Database & ORM:** PostgreSQL + Prisma ORM
- **Validasi:** Zod (Form input & API schemas)
- **WhatsApp Gateway:** Mock Service terstandarisasi (Siap plug-in API Fonnte / Wablas)

---

## 🚀 Fitur Utama

### 1. Public Booking Page (`/book/[slug]`)
- **Tanpa Registrasi / Login:** Pasien cukup memilih layanan, terapis, tanggal, dan jam kunjungan, lalu mengisi Nama & Nomor WhatsApp.
- **Smart Patient Resolution:** Otomatis mendeteksi jika nomor WhatsApp sudah pernah berkunjung dan menghubungkan data ke pasien lama tanpa membuat duplikasi.
- **Algoritma Anti-Bentrok Waktu:**
  ```ts
  existing.startAt < requestedEndAt && existing.endAt > requestedStartAt
  ```
  Menjamin tidak akan terjadi *double-booking* pada terapis yang sama.
- **Notifikasi WhatsApp Instan:** Antrean pesan `CONFIRM` langsung dijadwalkan, dilengkapi tombol langsung ke WhatsApp klinik.

### 2. Dashboard Jadwal Admin (`/dashboard/jadwal`)
- Monitor seluruh antrean treatment per tanggal dengan filter status (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`).
- **Alur Kerja Cepat:**
  - `PENDING` ➔ `CONFIRMED`
  - `CONFIRMED` ➔ `COMPLETED`: Memunculkan modal form **Rekam Medis (Treatment Record)** untuk mengisi kondisi kulit dan produk yang dipakai.
  - Otomatis mengupdate `Patient.lastVisitAt` dan menjadwalkan `WaReminder` bertipe `RE_TREATMENT` pada `now + nextVisitDays` (default 30 hari).

### 3. Mini-CRM & Follow-Up Pasien (`/dashboard/pasien`)
- Pencarian pasien berdasarkan nama atau nomor WhatsApp.
- **Filter Cerdas Pasien Berisiko Lapsi:** Filter khusus "Perlu Follow-Up (>30 hari tidak berkunjung)".
- **WhatsApp Direct Follow-Up:** Tombol `wa.me` dengan template pesan ramah yang sudah disiapkan untuk mengajak pasien reservasi kembali.
- Detail drawer riwayat rekam medis dan treatment sebelumnya.

### 4. Pengaturan Layanan & Terapis (`/dashboard/pengaturan`)
- Manajemen katalog layanan (Kategori, durasi menit, harga IDR, toggle aktif/nonaktif).
- Manajemen data terapis (Nama, spesialisasi, hari bertugas, toggle aktif/nonaktif).

---

## 📦 Panduan Menjalankan Proyek

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Database PostgreSQL
Salin file `.env.example` ke `.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/aesthetic_crm?schema=public"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```
*Pastikan database PostgreSQL lokal Anda sudah berjalan.*

### 3. Generate & Push Schema Prisma
```bash
npx prisma generate
npx prisma db push
```

### 4. Menjalankan Database Seeding
Jalankan file seed untuk memasukkan data klinik demo **GlowLab Aesthetic**, 4 layanan treatment, 2 terapis, 3 pasien, dan beberapa booking:
```bash
npm run prisma:seed
```

### 5. Jalankan Development Server
```bash
npm run dev
```

Buka browser di:
- **Landing Page & Quick Access:** [http://localhost:3000](http://localhost:3000)
- **Public Booking Pasien Demo:** [http://localhost:3000/book/glowlab](http://localhost:3000/book/glowlab)
- **Dashboard Jadwal Admin:** [http://localhost:3000/dashboard/jadwal](http://localhost:3000/dashboard/jadwal)
- **CRM Pasien:** [http://localhost:3000/dashboard/pasien](http://localhost:3000/dashboard/pasien)
- **Pengaturan Layanan & Terapis:** [http://localhost:3000/dashboard/pengaturan](http://localhost:3000/dashboard/pengaturan)
