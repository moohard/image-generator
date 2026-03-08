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
