# AssetDesk

**Sistem inventaris aset IT & helpdesk untuk perusahaan menengah.**
Dibangun dengan Laravel 13, Inertia.js dan React + TypeScript.

[![CI](https://github.com/VALENHILL/assetdesk/actions/workflows/ci.yml/badge.svg)](https://github.com/VALENHILL/assetdesk/actions/workflows/ci.yml)
![PHP 8.3](https://img.shields.io/badge/PHP-8.3-777BB4)
![Laravel 13](https://img.shields.io/badge/Laravel-13-FF2D20)
![React 19](https://img.shields.io/badge/React-19-61DAFB)
![License MIT](https://img.shields.io/badge/license-MIT-green)

> _English summary:_ AssetDesk is a small but complete internal tool that an IT department uses every day:
> it tracks company hardware and licenses, records who holds each device (with a full hand-over history),
> and runs a helpdesk ticket queue for employees. It is a portfolio project that reflects my day-to-day work as an
> IT Manager and web developer.

---

## Latar belakang

Sebagai IT Manager, dua pertanyaan yang paling sering muncul adalah:

1. **"Laptop ini sekarang dipegang siapa, dan sejak kapan?"** Biasanya jawabannya tersebar di spreadsheet dan chat.
2. **"Tiket saya sudah sampai mana?"** Permintaan bantuan masuk lewat WhatsApp, sehingga sulit diprioritaskan dan diukur.

AssetDesk menyatukan keduanya dalam satu aplikasi yang sederhana: inventaris aset beserta **riwayat serah terima** yang bisa diaudit, ditambah **antrean helpdesk** yang terhubung langsung ke aset yang bermasalah.

## Fitur

| Modul | Yang bisa dilakukan |
|---|---|
| **Dashboard** | Ringkasan total aset, tingkat pemakaian, tiket aktif per prioritas, rata-rata waktu penyelesaian, dan peringatan garansi yang segera habis. |
| **Inventaris Aset** | CRUD aset (laptop, PC, monitor, jaringan, printer, ponsel, lisensi). Tag aset dibuat otomatis (`AST-00001`). Pencarian dan filter status/kategori. |
| **Serah Terima** | Menyerahkan aset ke karyawan dan menerima pengembalian (opsional ditandai "perlu perbaikan"). Setiap perpindahan tercatat lengkap: siapa, kapan, oleh siapa, dan catatan kondisinya. |
| **Helpdesk** | Karyawan membuat tiket (kode `TKT-00001`) dan bisa menautkan aset yang sedang dipegangnya. Tim IT mengatur status, prioritas, dan teknisi. Ada diskusi lewat komentar. |
| **Aset Saya** | Karyawan melihat aset yang menjadi tanggung jawabnya beserta riwayatnya. |
| **Karyawan** | Daftar karyawan per departemen, lengkap dengan jumlah aset yang dipegang dan tiket aktif. |

### Peran pengguna

- **IT Admin**: akses penuh ke inventaris, serah terima, dan seluruh antrean tiket.
- **Karyawan**: hanya bisa membuat dan melihat tiket miliknya sendiri, serta melihat aset yang dipegangnya.

## Keputusan desain

Beberapa keputusan yang sengaja diambil, karena portofolio ini juga ingin menunjukkan cara berpikir, bukan hanya kode:

- **Riwayat serah terima tidak pernah ditimpa.** Status aset (`assigned_to`) hanyalah *snapshot*. Sumber kebenarannya ada di tabel `asset_assignments`, sehingga audit selalu bisa dilakukan.
- **Status "Dipakai" hanya bisa berubah lewat alur serah terima.** Form edit aset tidak bisa mengubahnya. Hal ini mencegah data inventaris dan riwayat menjadi tidak sinkron.
- **Logika bisnis ada di service** (`AssetAssignmentService`) dan dijalankan dalam transaksi database dengan `lockForUpdate`, sehingga satu aset tidak bisa diserahkan ke dua orang sekaligus.
- **Waktu penyelesaian tiket dicatat otomatis.** `resolved_at` diisi saat tiket ditutup dan dikosongkan lagi saat tiket dibuka kembali. Dari sini metrik rata-rata penyelesaian di dashboard dihitung.
- **Otorisasi berlapis**: middleware `admin` untuk area IT, `TicketPolicy` untuk akses per tiket, dan validasi yang memastikan karyawan hanya bisa menautkan aset miliknya sendiri.
- **Enum PHP** (`AssetStatus`, `TicketPriority`, dll.) menjadi satu-satunya sumber label. Frontend menerima `{ value, label }`, jadi teks tidak diduplikasi di dua tempat.

## Model data

```mermaid
erDiagram
    departments ||--o{ users : has
    users ||--o{ assets : "holds (assigned_to)"
    assets ||--o{ asset_assignments : history
    users ||--o{ asset_assignments : receives
    users ||--o{ tickets : requests
    users ||--o{ tickets : "handles (assignee)"
    assets ||--o{ tickets : "related to"
    tickets ||--o{ ticket_comments : has
    users ||--o{ ticket_comments : writes
```

## Tech stack

- **Backend:** Laravel 13 (PHP 8.3), Eloquent, Form Request, Policy, API Resource
- **Frontend:** Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, komponen bergaya shadcn/ui
- **Database:** SQLite (default) / MySQL / PostgreSQL
- **Kualitas:** PHPUnit (feature & unit test), Laravel Pint, TypeScript strict mode, GitHub Actions CI

## Menjalankan secara lokal

Kebutuhan: PHP 8.3+, Composer, Node.js 22+.

```bash
git clone https://github.com/VALENHILL/assetdesk.git
cd assetdesk
composer setup      # install dependency, buat .env, migrasi + data demo, build aset
composer dev        # menjalankan php artisan serve + vite
```

Buka http://localhost:8000 lalu masuk dengan akun demo (password: `password`):

| Peran | Email |
|---|---|
| IT Manager (admin) | `admin@assetdesk.test` |
| IT Support (admin) | `support@assetdesk.test` |
| Karyawan | `staff@assetdesk.test` |

Data demo berisi 6 departemen, 18 pengguna, 36 aset (sebagian sudah diserahkan beserta riwayatnya), dan 14 tiket dalam berbagai status.

## Testing

```bash
php artisan test
```

Test mencakup autentikasi, pembatasan akses per peran, alur serah terima (termasuk mencegah serah terima ganda), siklus hidup tiket, dan isi dashboard. CI juga menjalankan type-check TypeScript, build Vite, Pint, dan seeder di setiap push.

## Struktur penting

```
app/
├── Enums/                 # AssetStatus, AssetCategory, TicketStatus, TicketPriority, ...
├── Http/Controllers/      # Asset, AssetAssignment, Ticket, Dashboard, Employee, MyAsset
├── Http/Requests/         # Validasi form aset & tiket
├── Http/Resources/        # Bentuk data yang dikirim ke React
├── Models/                # Asset, AssetAssignment, Ticket, TicketComment, Department, User
├── Policies/TicketPolicy.php
└── Services/AssetAssignmentService.php
resources/js/pages/        # Halaman React per modul
tests/Feature/             # Test end-to-end per modul
```

## Roadmap

- [ ] Cetak Berita Acara Serah Terima (BAST) dalam format PDF
- [ ] Target SLA per prioritas beserta indikator tiket yang terlambat
- [ ] Pengingat masa berlaku lisensi software lewat email
- [ ] Import aset dari file Excel/CSV
- [ ] Notifikasi ke karyawan saat status tiket berubah

## Tentang pembuat

**Hendy Surya Pandunata**, IT Manager & Web Developer.
Sehari-hari membangun dan mengelola sistem internal perusahaan (HRIS, CRM, inventaris, akuntansi) dengan Laravel dan React.

---

Kerangka aplikasi dibangun di atas [Laravel React Starter Kit](https://github.com/laravel/react-starter-kit) (MIT). Dirilis dengan [lisensi MIT](LICENSE).
