# 🛒 BE E-Commerce - Backend API

Backend lengkap untuk sistem E-Commerce dengan **Node.js + Express + Prisma + MySQL**.

## 🏗️ Struktur Folder

```
be-ecommerce/
│
├── prisma/
│   ├── schema.prisma       ← Struktur database
│   └── seed.js             ← Data awal
│
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── reportController.js
│   │   ├── bundleController.js
│   │   ├── userController.js
│   │   ├── ratingController.js
│   │   └── dashboardController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js    ← JWT Verification
│   │   ├── roleMiddleware.js    ← Role-based access
│   │   └── uploadMiddleware.js  ← Multer file upload
│   │
│   ├── prisma/
│   │   └── client.js           ← Prisma client singleton
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── reportRoutes.js
│   │   ├── bundleRoutes.js
│   │   ├── userRoutes.js
│   │   ├── ratingRoutes.js
│   │   └── dashboardRoutes.js
│   │
│   ├── app.js              ← Express app setup
│   └── server.js           ← Entry point
│
├── uploads/                ← Folder gambar (auto-created)
├── .env
├── .gitignore
└── package.json
```

---

## ⚙️ Instalasi

### 1. Install dependencies

```bash
npm install
```

### 2. Setup database

Edit file `.env`:
```env
DATABASE_URL="mysql://root:PASSWORD@localhost:3306/be_ecommerce"
JWT_SECRET="ganti_dengan_secret_yang_kuat"
```

### 3. Migrasi database

```bash
npx prisma migrate dev --name init
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Isi data awal (seed)

```bash
npm run prisma:seed
```

### 6. Jalankan server

```bash
npm run dev
```

Server berjalan di: `http://localhost:3000`

---

## 🔑 Role & Akses

| Role | Deskripsi |
|------|-----------|
| **Guest** | Bisa lihat produk, buat order, beri rating |
| **Staff** | Bisa login, update stok/foto, buat laporan |
| **Owner** | Akses penuh: kelola staff, bundling, laporan semua staff |

---

## 📡 Semua Endpoint

### Auth
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/register` | Owner | Buat user baru |
| GET | `/api/auth/me` | Private | Profil sendiri |
| PUT | `/api/auth/change-password` | Private | Ganti password |

### Products
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| GET | `/api/products` | Public | Get semua produk |
| GET | `/api/products/:id` | Public | Get produk by ID |
| POST | `/api/products` | Owner | Buat produk baru |
| PUT | `/api/products/:id` | Staff, Owner | Update produk |
| PATCH | `/api/products/:id/stock` | Staff, Owner | Update stok saja |
| DELETE | `/api/products/:id` | Owner | Hapus produk |

### Orders
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| POST | `/api/orders` | Public | Buat order (Guest) |
| GET | `/api/orders` | Staff, Owner | Lihat semua order |
| GET | `/api/orders/:id` | Staff, Owner | Lihat order by ID |
| PATCH | `/api/orders/:id/status` | Staff, Owner | Update status |
| DELETE | `/api/orders/:id` | Owner | Hapus order |

### Reports
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| GET | `/api/reports` | Staff, Owner | Get laporan |
| GET | `/api/reports/:id` | Staff, Owner | Get laporan by ID |
| POST | `/api/reports` | Staff, Owner | Buat laporan |
| PUT | `/api/reports/:id` | Staff, Owner | Update laporan |
| DELETE | `/api/reports/:id` | Owner | Hapus laporan |

### Bundles
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| GET | `/api/bundles` | Public | Get semua bundle |
| GET | `/api/bundles/:id` | Public | Get bundle by ID |
| POST | `/api/bundles` | Owner | Buat bundle |
| PUT | `/api/bundles/:id` | Owner | Update bundle |
| DELETE | `/api/bundles/:id` | Owner | Hapus bundle |

### Users (Kelola Staff)
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| GET | `/api/users` | Owner | Get semua user |
| GET | `/api/users/:id` | Owner | Get user by ID |
| POST | `/api/users` | Owner | Buat staff baru |
| PUT | `/api/users/:id` | Owner | Update staff |
| DELETE | `/api/users/:id` | Owner | Hapus staff |

### Ratings
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| POST | `/api/ratings` | Public | Beri rating (Guest) |
| GET | `/api/ratings` | Staff, Owner | Lihat semua rating |

### Dashboard
| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| GET | `/api/dashboard` | Staff, Owner | Statistik umum |
| GET | `/api/dashboard/sales` | Owner | Statistik penjualan per bulan |

---

## 🔒 Cara Pakai JWT

1. Login dulu di `/api/auth/login`
2. Copy token dari response
3. Tambahkan di header setiap request:

```
Authorization: Bearer <token_kamu>
```

---

## 📤 Upload Gambar

Gunakan `multipart/form-data` saat upload:

```
POST /api/products
Content-Type: multipart/form-data

Field: image (file)
Field: name (text)
Field: price (text)
```

Gambar bisa diakses di:
```
http://localhost:3000/uploads/<nama_file>
```

---

## 🌱 Akun Default (setelah seed)

| Role | Email | Password |
|------|-------|----------|
| Owner | owner@ecommerce.com | owner123 |
| Staff | staff@ecommerce.com | staff123 |
