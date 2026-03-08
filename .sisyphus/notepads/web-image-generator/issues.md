# Issues — web-image-generator

## [2026-03-08] Session Start

### Potensi Masalah
1. Tailwind v4 memiliki konfigurasi yang berbeda dari v3 — `tailwind.config.ts` mungkin tidak diperlukan (Tailwind v4 pakai CSS config)
2. shadcn/ui dengan Tailwind v4 — perlu cek docs terbaru untuk kompatibilitas
3. Next.js 16 vs 15 — plan ditulis untuk 15, tapi kita pakai 16 (lebih baru, seharusnya kompatibel)
4. `app/` → `src/app/` migration perlu dilakukan dengan hati-hati

### Resolved
- (belum ada)

## [2026-03-09] F1 Audit Findings

### Open Issues
1. `src/app/api/generations/route.ts` belum melakukan validasi upload server-side sesuai plan: hanya menerima satu `referenceImageBase64` string tanpa validasi jumlah file, MIME type, atau batas 10MB/file.
2. Kepatuhan Bahasa Indonesia belum 100%: masih ada string UI berbahasa Inggris seperti `Auto` di `src/components/generator/GenerationOptions.tsx` dan `Generated image` di `src/app/page.tsx`.
3. `src/components/layout/Navigation.tsx` menaut ke `/gallery`, tetapi `src/app/gallery/page.tsx` tidak ada; build lolos karena route tidak diakses saat build.

### Verified Positives
- API proxy tetap server-side; pencarian `ARK_API_KEY` di `src/` hanya muncul di config, API routes, dan test files.
- `src/services/image-generation.ts` mengunduh URL hasil BytePlus lalu menyimpan ke local storage sebelum mengembalikan path ke UI.
- `src/services/storage.ts` memakai `sharp` untuk konversi format download tanpa menimpa file original.
- `pnpm vitest run`, `pnpm typecheck`, dan `pnpm build` semuanya exit code 0 saat audit.

## [2026-03-09] F1 Re-Verification

### Recheck Results
- `pnpm vitest run` kembali lulus: 13 test files, 47 tests.
- `pnpm typecheck` exit code 0.
- `pnpm build` exit code 0 dan sekarang memuat route statis `/gallery`.
- `src/app/gallery/page.tsx` tersedia.
- `src/app/api/generations/route.ts` memang sudah memiliki field `referenceFileSizeMb` dan `referenceFileMime` pada schema.
- `src/app/layout.tsx` tetap memakai `className="dark"` pada elemen `<html>`.

### Remaining Gaps
1. Validasi upload server-side masih lemah: `referenceFileSizeMb` dan `referenceFileMime` bersifat optional dan berasal dari payload client, sehingga batas ukuran/MIME belum benar-benar diverifikasi dari konten file di server.
2. Kepatuhan Bahasa Indonesia masih belum penuh; string Inggris masih ada di `src/components/generator/GenerationOptions.tsx`, `src/app/page.tsx`, `src/app/layout.tsx`, dan `src/components/layout/Navigation.tsx`.

## 2026-03-09 - F4 Scope Fidelity Findings
- Must Have "dark mode only styling" belum strict karena `globals.css` masih punya token light pada `:root`.
- Must Have upload validation server-side belum memenuhi kontrak `max 10 files`; backend hanya menerima single `referenceImageBase64`.
- Must Have TDD tidak bisa diverifikasi penuh karena evidence RED->GREEN hanya terdokumentasi sampai task awal.

## 2026-03-09 - F2 code quality review
- MAJOR: `src/app/api/generations/route.ts` masih menumpuk validation, file decoding, orchestration, persistence, dan response mapping dalam satu handler.
- MAJOR: Type safety dibypass oleh `z.string()` + cast pada `aspectRatio`, serta cast response provider tanpa schema validation.
- MAJOR: `src/app/page.tsx` masih mencampur UI, fetch orchestration, dan file encoding; `outputFormat` menjadi state yang tidak berdampak ke behavior.
- MINOR: `pnpm lint` masih warning pada `src/__tests__/types.test.ts` karena unused imports.

## [2026-03-09] F1 Final Audit Verdict

### Open Issues
1. Evidence `.sisyphus/evidence/` hanya mencakup task 1-4; task 5-25 tidak punya artifact QA plan yang memadai.
2. Task 14-25 kekurangan file test yang diwajibkan plan, khususnya route download, seluruh komponen Wave 4-5, state components, dan suite E2E.
3. UI belum 100% Bahasa Indonesia dan dark-only belum ketat karena masih ada string Inggris serta light theme tokens di `src/app/globals.css`.
4. Flow gallery/download/state management masih parsial dibanding plan: tidak ada detail modal penuh, reusable state components, suite E2E lengkap, atau final `test:e2e` pipeline.

## 2026-03-09 - F3 Manual QA Issues
- CRITICAL: `POST /api/generations` gagal 500 karena `ARK_API_KEY` undefined di runtime env.
- HIGH: Gallery menampilkan 5 record dengan thumbnail rusak (`/_next/image` 400 untuk `/uploads/img*.png`).
- HIGH: `GET /api/history/[id]/download` ikut gagal 500 karena `getConfig()` mewajibkan `ARK_API_KEY` meski flow download bersifat lokal.
- HIGH: Route spec `/galeri` tidak tersedia; aplikasi hanya expose `/gallery`.
- MEDIUM: Klik card gallery membuka dialog download, bukan detail modal sesuai expected outcome.
- MEDIUM: Tombol pagination `Muat Lebih Banyak` tidak ada.
- MEDIUM: Error download tidak tampil ke user, hanya ke console.
