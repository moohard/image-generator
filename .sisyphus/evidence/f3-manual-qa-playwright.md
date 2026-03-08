# F3: Manual QA Playwright Report

## Test Session Info
- Date: 2026-03-09T01:02:46+08:00
- Browser: Chromium (Playwright, headed)
- Base URL: http://localhost:3000
- Dev Server: running via `pnpm dev`
- Notes: Testing dilakukan pada kondisi runtime aktual. Environment `.env` tidak memuat `ARK_API_KEY`, sehingga seluruh flow yang butuh backend generation/download terkena error 500.

## Test Scenarios

### 1. Generator Page (/)

#### Scenario 1.1: Text-to-Image with Enhancement
- Steps:
  1. Buka `/`
  2. Isi prompt `Seekor rubah astronot bergaya sinematik di permukaan bulan`
  3. Pastikan toggle `Perkuat Prompt` aktif
  4. Klik `Buat Gambar`
- Expected: Prompt diproses, loading tampil, gambar berhasil dibuat, hasil tampil di panel kanan.
- Actual: Loading sempat tampil, lalu request `POST /api/generations` gagal 500. Server log menunjukkan `ARK_API_KEY` undefined.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-1-1-t2i-enhance.png`

#### Scenario 1.2: Image-to-Image with Reference
- Steps:
  1. Buka `/`
  2. Isi prompt `Render produk sepatu putih dengan pencahayaan studio`
  3. Upload file referensi `.sisyphus/evidence/reference-test.png`
  4. Klik `Buat Gambar`
- Expected: File referensi diterima, generation menggunakan reference image, hasil tampil.
- Actual: Upload file berhasil dan nama file tampil, tetapi generation tetap gagal 500 pada `POST /api/generations`.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-1-2-i2i.png`

#### Scenario 1.3: Enhancement Toggle OFF
- Steps:
  1. Buka `/`
  2. Nonaktifkan switch `Perkuat Prompt`
- Expected: Tombol `Perkuat Prompt` hilang dan mode enhancement nonaktif.
- Actual: Switch berubah ke OFF dan tombol `Perkuat Prompt` tidak lagi tampil.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-1-3-no-enhance.png`

#### Scenario 1.4: Aspect Ratio Selector
- Steps:
  1. Buka `/`
  2. Ubah `Rasio Aspek` dari `1:1` ke `16:9`
- Expected: Nilai selector berubah ke `16:9`.
- Actual: Selector berhasil berpindah ke `16:9`.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-1-4-aspect-ratio.png`

#### Scenario 1.5: Quality Selector
- Steps:
  1. Buka `/`
  2. Klik opsi `4K`
- Expected: Opsi `4K` menjadi aktif.
- Actual: Tombol `4K` terpilih.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-1-5-quality.png`

#### Scenario 1.6: Format Selector
- Steps:
  1. Buka `/`
  2. Klik opsi `webp` pada `Format Unduhan`
- Expected: Opsi `webp` menjadi aktif.
- Actual: Tombol `webp` terpilih.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-1-6-format.png`

#### Scenario 1.7: Loading States
- Steps:
  1. Isi prompt valid
  2. Klik `Buat Gambar`
- Expected: Tombol dan panel hasil menampilkan state loading.
- Actual: Teks loading `Membuat gambar Anda...` muncul sebelum request gagal.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-1-7-loading.png`

#### Scenario 1.8: Error States
- Steps:
  1. Jalankan generation dari halaman utama
  2. Tunggu respons error
- Expected: Pesan error tampil jelas ke user.
- Actual: Pesan `Gagal menghasilkan gambar. Silakan coba lagi.` tampil di bawah form.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-1-8-error-state.png`

#### Scenario 1.9: Result Display
- Steps:
  1. Jalankan flow generation penuh
  2. Observasi panel hasil
- Expected: Panel kanan menampilkan gambar hasil generate.
- Actual: Tidak ada hasil yang pernah tampil karena API generation gagal; panel tetap placeholder.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-1-9-result-display.png`

### 2. Gallery Page

#### Scenario 2.1: Grid with History
- Steps:
  1. Buka `/gallery`
  2. Tunggu history selesai dimuat
- Expected: Grid riwayat tampil dengan thumbnail valid.
- Actual: Grid memuat 5 record, tetapi semua thumbnail gagal dimuat (`/_next/image?...` mengembalikan 400 karena file upload tidak valid/tidak ada).
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-2-1-grid.png`

#### Scenario 2.2: Card Detail Modal
- Steps:
  1. Buka `/gallery`
  2. Klik salah satu card history
- Expected: Modal detail card tampil dengan preview/detail record.
- Actual: Klik card langsung membuka `Unduh Gambar`; tidak ada modal detail terpisah dengan preview/metadata.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-2-2-card-dialog.png`

#### Scenario 2.3: Empty State
- Steps:
  1. Coba akses Gallery tanpa memodifikasi data existing
  2. Cari kondisi ketika data kosong
- Expected: Jika tidak ada data, empty state `Belum ada gambar` dapat diverifikasi.
- Actual: Tidak bisa diverifikasi secara manual tanpa tindakan destruktif karena environment sudah berisi 5 record dan aplikasi tidak menyediakan reset/delete untuk QA.
- Status: BLOCKED
- Screenshot: `.sisyphus/evidence/f3-2-2-empty-blocked.png`

#### Scenario 2.4: Pagination `Muat Lebih Banyak`
- Steps:
  1. Buka `/gallery`
  2. Cari kontrol pagination di bawah grid
- Expected: Tombol `Muat Lebih Banyak` tersedia sesuai requirement.
- Actual: Tidak ada tombol pagination/load more sama sekali.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-2-3-pagination-missing.png`

### 3. Download Dialog

#### Scenario 3.1: Format Selection
- Steps:
  1. Buka `/gallery`
  2. Klik satu card untuk membuka dialog download
  3. Pindah format dari `png` ke `jpeg` lalu `webp`
- Expected: Opsi format bisa dipilih dan state aktif berubah.
- Actual: Pilihan format berhasil berpindah dan `webp` aktif.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-3-1-format.png`

#### Scenario 3.2: Download Action
- Steps:
  1. Buka dialog download
  2. Pilih `webp`
  3. Klik `Unduh`
- Expected: File berhasil diunduh.
- Actual: Request `GET /api/history/108/download?format=webp` gagal 500. Download tidak terjadi.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-3-2-download-action.png`

#### Scenario 3.3: Error Handling
- Steps:
  1. Trigger download pada record gallery
  2. Observasi feedback UI setelah request gagal
- Expected: User mendapat pesan error yang jelas di UI.
- Actual: Tidak ada error UI. Hanya muncul console error `Download error: Error: Download gagal`, dialog tetap terbuka.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-3-3-download-error.png`

### 4. UI/UX Compliance

#### 4.1: Dark Mode Only
- Steps:
  1. Buka `/`
  2. Cek class root dan cari toggle tema
- Expected: Aplikasi dark mode only dan tidak ada switch ke light theme.
- Actual: `html` memiliki class `dark` dan tidak ditemukan theme toggle.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-4-1-dark-mode.png`

#### 4.2: Bahasa Indonesia
- Steps:
  1. Buka halaman utama dan gallery
  2. Audit copy utama yang tampil ke user
- Expected: Semua teks user-facing dalam Bahasa Indonesia.
- Actual: UI mayoritas Indonesia, tetapi masih ada string Inggris seperti `Web Image`, `Web Image Generator`, dan route spec `/galeri` justru memunculkan 404 bawaan berbahasa Inggris.
- Status: FAIL
- Screenshot: `.sisyphus/evidence/f3-4-2-indonesian.png`

#### 4.3: Responsive Desktop
- Steps:
  1. Resize browser ke `1440x1200`
  2. Buka `/`
- Expected: Layout desktop stabil, panel generator dan hasil tersusun baik.
- Actual: Layout desktop tampil stabil dan CTA tetap terlihat.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-4-3-responsive-desktop.png`

#### 4.4: Responsive Mobile
- Steps:
  1. Resize browser ke `390x844`
  2. Buka `/`
- Expected: Layout menumpuk rapi dan tetap usable di mobile.
- Actual: Form generator menumpuk vertikal dan tetap bisa diakses.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-4-4-responsive-mobile.png`

#### 4.5: Navigation Works
- Steps:
  1. Dari homepage klik link `Galeri`
  2. Verifikasi pindah ke halaman gallery
  3. Verifikasi link `Generator` kembali ke homepage
- Expected: Navigasi utama bekerja.
- Actual: Navigasi header `/` <-> `/gallery` bekerja. Namun route yang diminta spec `/galeri` tidak tersedia.
- Status: PASS
- Screenshot: `.sisyphus/evidence/f3-4-5-navigation.png`

## Bugs/Issues Found

| ID | Severity | Description | Steps to Reproduce | Screenshot |
|----|----------|-------------|-------------------|------------|
| B01 | Critical | Flow generate gagal total karena runtime env tidak memuat `ARK_API_KEY`; `POST /api/generations` selalu 500. | Buka `/`, isi prompt, klik `Buat Gambar`. | `.sisyphus/evidence/f3-1-1-t2i-enhance.png` |
| B02 | High | Gallery menampilkan record history, tetapi semua thumbnail rusak/invalid dan `/_next/image` mengembalikan 400. | Buka `/gallery` dan tunggu grid ter-load. | `.sisyphus/evidence/f3-2-1-grid.png` |
| B03 | High | Endpoint download ikut gagal karena `getConfig()` mewajibkan `ARK_API_KEY`, padahal flow download lokal seharusnya tidak butuh external API key. | Buka dialog download dari gallery lalu klik `Unduh`. | `.sisyphus/evidence/f3-3-2-download-action.png` |
| B04 | High | Route sesuai spec `/galeri` tidak tersedia; hanya `/gallery`. | Buka `http://localhost:3000/galeri`. | `.sisyphus/evidence/f3-bug-404-galeri.png` |
| B05 | Medium | Klik card gallery tidak membuka detail modal; hanya langsung ke dialog unduh. | Buka `/gallery`, klik salah satu card. | `.sisyphus/evidence/f3-2-2-card-dialog.png` |
| B06 | Medium | Fitur pagination `Muat Lebih Banyak` tidak diimplementasikan. | Buka `/gallery`, scroll ke bawah. | `.sisyphus/evidence/f3-2-3-pagination-missing.png` |
| B07 | Medium | Error download tidak memiliki feedback UI; hanya console error. | Trigger download yang gagal dari dialog unduh. | `.sisyphus/evidence/f3-3-3-download-error.png` |
| B08 | Low | Copy belum 100% Bahasa Indonesia (`Web Image`, `Web Image Generator`, 404 default berbahasa Inggris). | Buka `/` dan `/galeri`. | `.sisyphus/evidence/f3-4-2-indonesian.png` |

## Supporting Evidence

- Browser console errors: `.sisyphus/evidence/f3-console-errors.log`
- Dev server log: `.sisyphus/evidence/f3-dev-server.log`
- Dev log highlights:
  - `Generation error: ... path: ["ARK_API_KEY"]`
  - `Download error: ... path: ["ARK_API_KEY"]`
  - `The requested resource isn't a valid image for /uploads/img*.png`

## Summary

- Total Scenarios: 21
- Passed: 11
- Failed: 9
- Blocked: 1

## Final Verdict

**REJECT**

Reason: Critical user flow belum layak rilis. Text-to-image dan image-to-image gagal total (B01), gallery menampilkan asset rusak (B02), download gagal (B03), dan route spec `/galeri` tidak tersedia (B04). Dengan kondisi ini, dua critical path utama yang diminta (`Homepage -> Generate -> View result -> Download` dan `Gallery -> View history -> Open detail -> Download`) belum lolos QA manual.
