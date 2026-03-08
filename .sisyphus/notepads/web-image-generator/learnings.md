# Learnings — web-image-generator

## [2026-03-08] Session Start

### Project State
- Direktori kerja: `/media/moohard/windows/laragon/www/web-image`
- Branch: `feature/web-image-generator`
- Next.js versi: 16.1.6 (bukan 15 seperti rencana — gunakan versi yang ada)
- React: 19.2.3
- Package manager: `pnpm`
- Tailwind CSS v4 (bukan v3 — perlu perhatian saat konfigurasi shadcn/ui)
- Shadcn sudah ada di devDependencies tapi belum di-init
- Struktur saat ini: `app/` (bukan `src/app/`) — Task 1 perlu migrasi ke `src/`

### Catatan Penting
- Next.js 16 + Tailwind v4 = berbeda dari rencana (shadcn init config berbeda)
- Direktori struktur existing: `app/` tanpa `src/`, perlu direstrukturisasi
- Script `typecheck` dan `test` belum ada di package.json
- Vitest, Playwright, Prisma belum diinstall

## [2026-03-08] Task 1: Next.js Scaffold + Tooling Setup

### Completed Tasks
- `app/` dipindahkan ke `src/app/`
- `tsconfig.json` diupdate: strict mode enabled, path alias `@/` → `./src/*`
- `next.config.ts` diupdate: output standalone, image remotePatterns untuk byteplus
- `vitest.config.ts` dibuat: environment happy-dom, include src/**/*.test.ts
- `playwright.config.ts` dibuat: baseURL localhost:3000
- `package.json` scripts ditambahkan: test, test:watch, typecheck, playwright
- `.env.example` dibuat dengan ARK_API_KEY dan ARK_BASE_URL
- `.gitignore` diupdate: uploads/, prisma/*.db
- `src/__tests__/setup.test.ts` dibuat: test sederhana expect(true).toBe(true)
- Dependencies installed: vitest, @vitejs/plugin-react, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, happy-dom, @playwright/test

### Verification Results
- `pnpm test` → PASS (1 test)
- `pnpm typecheck` → 0 errors
- `pnpm build` → exit code 0

### Notes
- Tailwind v4 TIDAK membutuhkan tailwind.config.ts (konfigurasi di CSS via @import)
- Setelah pindahkan app/ ke src/app/, perlu hapus .next/ agar type generation benar

## [2026-03-08] Task 2: Prisma + SQLite Schema

### Completed Tasks
- Schema dibuat dengan model Generation sesuai spesifikasi
- DATABASE_URL menggunakan format `file:./dev.db`
- Prisma client singleton pattern digunakan untuk hot-reload di Next.js
- Prisma 7 menggunakan adapter pattern (bukan driver lama)
- Test menggunakan type checking (bukan mock atau real DB) untuk schema verification
- libsql adapter digunakan karena better-sqlite3 membutuhkan native build
- vitest config diupdate untuk load env via setupFiles

### Technical Notes
- Prisma 7.x membutuhkan adapter untuk SQLite: `@prisma/adapter-libsql` + `@libsql/client`
- Atau `@prisma/adapter-better-sqlite3` + `better-sqlite3` (memerlukan native build)
- Konfigurasi database URL tidak lagi di schema.prisma (Prisma 7) tapi di prisma.config.ts
- TypeScript types dapat digunakan untuk verifikasi schema tanpa koneksi DB

### Verification Results
- `pnpm prisma migrate dev` → success
- `pnpm prisma generate` → success
- `pnpm vitest run src/__tests__/prisma-schema.test.ts` → PASS (3 tests)
- Database file: `prisma/dev.db` created

#YQ|
## [2026-03-08] Task 3: Shared TypeScript Types + Config Contracts
#ZT|
#YJ|### Completed Tasks
#GK|- `src/types/api.ts` dibuat: BytePlus API request/response types
#YQ|- `src/types/generation.ts` dibuat: internal app types (GenerationRecord, FormData, etc)
#QM|- `src/types/index.ts` dibuat: barrel export untuk semua types
#XZ|- `src/__tests__/types.test.ts` dibuat: type-level tests dengan expectTypeOf
#GK|
#YQ|### Technical Notes
#RT|- generation.ts import AspectRatio, Quality, OutputFormat dari api.ts
#BY|- Type definitions terpisah: API contract vs internal app types
#YQ|- Barrel export memudahkan import di seluruh aplikasi: `import { AspectRatio } from '@/types'`
#YQ|
#XW|### Verification Results
#TH|- `pnpm typecheck` → 0 errors
#YQ|- `pnpm vitest run src/__tests__/types.test.ts` → PASS (7 tests)
#YQ|

## [2026-03-08] Task 4: Environment Validation + Config Module

### Completed Tasks
- `src/lib/config.ts` dibuat dengan Zod schema validation
- Menggunakan lazy initialization (`getConfig()`) agar tidak crash saat import di test env
- Default values: ARK_BASE_URL, IMAGE_MODEL, ENHANCE_MODEL, UPLOAD_DIR, MAX_FILE_SIZE_MB, MAX_REFERENCE_IMAGES
- `src/__tests__/config.test.ts` dibuat dengan 3 TDD tests
- Zod package installed

### Technical Notes
- KRITIS: Jangan export config langsung di module level — akan crash karena ARK_API_KEY tidak ada di test env
- Gunakan lazy function `getConfig()` yang baru dipanggil saat runtime
- `z.coerce.number()` digunakan untuk mengkonversi string environment variable ke number
- `_resetConfig()` export untuk testing agar setiap test dapat reset cache

### Verification Results
- `pnpm vitest run src/__tests__/config.test.ts` → PASS (3 tests)
- `pnpm typecheck` → 0 errors

## [2026-03-09] F1 Audit Notes

### Compliance Snapshot
- Struktur file inti sesuai plan: 4 API routes, 4 service files, 1 repository, komponen generator/gallery, type files, dan `.env.example` tersedia.
- Build dan typecheck dapat sukses meski masih ada gap fungsional; audit plan tetap perlu memeriksa isi file, bukan hanya exit code command.
- Gap paling signifikan terhadap plan saat snapshot ini adalah validasi upload server-side yang belum diimplementasikan pada route generasi.
- Untuk klaim "Bahasa Indonesia penuh", perlu audit literal string UI karena mixed-language masih mudah lolos dari review visual cepat.

## [2026-03-09] F1 Re-Verification Notes

### Audit Learnings
- Kehadiran field validasi di schema belum cukup untuk memenuhi requirement "server-side validation" jika nilai masih opsional dan sepenuhnya dipercaya dari client payload.
- `pnpm build` yang sukses berguna untuk konfirmasi route existence (`/gallery`), tetapi tidak otomatis membuktikan semua must-have plan sudah terpenuhi.
- Audit kepatuhan perlu membedakan antara "fitur ada" dan "fitur ditegakkan dengan benar".
