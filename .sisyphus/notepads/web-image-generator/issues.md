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
