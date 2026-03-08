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

---

## [2026-03-09] Final Wave Audit — Key Learnings

### F1: Plan Compliance — Critical Gaps

1. **Evidence is NOT optional** — QA scenarios MUST be executed and saved to `.sisyphus/evidence/`. Task tanpa evidence = non-compliant.
2. **Test files are mandatory** — Every task in plan specifies test file path. Missing test = automatic non-compliance.
3. **Route naming matters** — Plan says `/galeri`, implementation uses `/gallery`. This counts as deviation.
4. **UI language must be 100%** — Even single English string (`Web Image`, `Beta`, `Auto`) = Bahasa Indonesia requirement not met.
5. **Dark mode only means NO light tokens** — Having `:root` with light theme vars violates "dark mode only" requirement.

### F2: Code Quality — Patterns to Avoid

1. **Never cast API responses** — Use Zod schema validation instead of `as Type`. Cast = type safety bypass.
2. **Keep routes thin** — API route > 100 lines = SRP violation. Extract validation, helpers, orchestration.
3. **Preserve typed errors** — Wrapping typed error in generic `Error` loses context. Use domain-specific error classes.
4. **Component size matters** — React component > 150 lines = extract hooks, split presentational/logic.
5. **Single source of truth for types** — Duplicating Prisma schema types manually = drift risk. Derive types from Prisma.

### F4: Scope Fidelity — Guardrails Are Real

1. **"Must NOT Have" means NEVER** — Even small auth feature, even one cloud storage call = violation.
2. **"Must Have" is binary** — Partial implementation = not implemented. Max 10 files means exactly that, not 1.
3. **TDD evidence required** — No proof of RED-before-GREEN = TDD requirement unverified.
4. **Dark mode only is strict** — Light theme tokens in CSS = requirement not met, even if `<html>` has `dark` class.

### Remediation Strategy

1. **Fix code quality FIRST** (R1) — F2 issues block F1 re-audit. Can't claim compliance with broken architecture.
2. **Then create tests** (R2) — Tests are easiest to write after code is clean. Clean code → clean tests.
3. **Then fix UI compliance** (R3) — Translation and CSS cleanup are quick wins.
4. **Then execute QA scenarios** (R4) — Evidence collection is mechanical once features are complete.
5. **Finally re-audit** (R5) — All 4 reviewers must APPROVE.

### Session IDs for Continuity

- F1 Audit Session: `ses_331a5101effeyRxEq01d4m62Ur`
- F2 Review Session: `ses_331a4e88dffeZbfH1Uyi1cnpgE`
- F3 QA Session: `ses_331a4acecffe5mKQmGctW2nUVw`
- F4 Scope Session: `ses_331a47988ffenic1ejoStb4fRL`
- Current Session: `ses_331a6285affezjQcKrsr27eZtK`

### Files to Reference During Remediation

- F1 Report: `.sisyphus/evidence/f1-plan-compliance-audit.md`
- F2 Report: `.sisyphus/evidence/f2-code-quality-review.md`
- F4 Report: `.sisyphus/evidence/f4-scope-fidelity.md`
- Issues Log: `.sisyphus/notepads/web-image-generator/issues.md`
- Problems Log: `.sisyphus/notepads/web-image-generator/problems.md`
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

## 2026-03-09 - F4 Scope Fidelity
- Guardrail Must NOT Have terjaga: tidak ditemukan auth/social/billing/multi-user/cloud storage/websocket-worker/canvas/editing/admin/batch/community di `src`.
- Pola compliance kuat: API hanya GET/POST, repository history append-only (`create/findAll/findById/count`).
- API image flow sudah sesuai best practice MVP: remote URL BytePlus di-download dulu lalu disimpan local sebelum dikirim ke UI.

## 2026-03-09 - F2 code quality review
- Boundary repository relatif bersih dan fokus; problem maintainability terbesar ada di API route utama dan komponen halaman utama.
- Prisma schema dan interface domain manual saat ini menduplikasi shape data generation, sehingga risiko drift cukup tinggi.
- Verifikasi statis saat review: `pnpm typecheck` dan `pnpm build` lulus; lint warning terbatas ke file test.

## [2026-03-09] F1 Plan Compliance Audit

### Audit Learnings
- Untuk audit plan, keberadaan fitur saja tidak cukup; artifact evidence dan file test yang diminta plan harus ada dengan nama/path yang konsisten.
- Banyak task Wave 4-6 di repo ini sudah punya implementasi parsial, tetapi gagal compliance karena acceptance criteria plan meminta detail UI, test, dan QA scenario yang lebih spesifik.
- Build yang lolos dapat dipakai untuk memverifikasi existence route, tetapi tidak membuktikan TDD compliance atau kelengkapan QA evidence.

## 2026-03-09 - F3 Manual QA Learnings
- QA runtime membuktikan environment delivery saat ini belum siap karena `ARK_API_KEY` tidak tersedia; flow generate dan download lokal sama-sama terblokir oleh validasi config.
- Gallery dapat memuat record history tanpa error API, tetapi asset thumbnail tetap bisa rusak jika file `uploads` tidak sinkron dengan data database.
- Untuk flow download lokal, dependency ke config external API adalah coupling yang tidak perlu dan langsung terlihat saat QA manual.
