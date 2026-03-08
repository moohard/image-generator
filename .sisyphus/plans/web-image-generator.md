# Web Image Generator (Leonardo.ai-like)

## TL;DR

> **Quick Summary**: Membangun aplikasi web AI image generator mirip Leonardo.ai menggunakan Next.js (App Router) + Tailwind + shadcn/ui, dengan backend proxy ke BytePlus ARK API (Seedream 4.5 untuk generasi gambar, Seed-1.8 untuk prompt enhancement). History dan gambar disimpan lokal (SQLite + filesystem).
> 
> **Deliverables**:
> - Halaman utama generator (text-to-image + image-to-image)
> - Fitur prompt enhancement otomatis via Seed-1.8 LLM
> - Selector aspect ratio, quality (1K/2K/4K), dan output format (PNG/JPEG/WebP)
> - Gallery/history persisten dengan SQLite + local image storage
> - Prompt templates/helper dalam Bahasa Indonesia
> - Dark mode only UI dalam Bahasa Indonesia
> - Server-side API proxy (API key aman)
> 
> **Estimated Effort**: Large
> **Parallel Execution**: YES — 6 waves
> **Critical Path**: Scaffold → Prisma/DB → BytePlus Client → API Routes → UI Integration → E2E Verification

---

## Context

### Original Request
Pengguna ingin membangun aplikasi web untuk generate gambar mirip Leonardo.ai, menggunakan model Seedream 4.5 (`seedream-4-5-251128`) dari BytePlus ARK dengan base URL `https://ark.ap-southeast.bytepluses.com/api/v3`. Ditambah fitur prompt enhancement menggunakan model Seed-1.8 (`seed-1-8-251228`).

### Interview Summary
**Key Discussions**:
- **Tech Stack**: Next.js App Router + React + Tailwind CSS + shadcn/ui — dipilih untuk mendukung API routes sebagai proxy dan UI modern
- **Database**: SQLite via Prisma ORM — file-based, tidak butuh server database terpisah
- **Image Storage**: Server lokal — gambar di-download dari BytePlus lalu disimpan di filesystem, path disimpan di SQLite
- **API Strategy**: Server-side proxy via Next.js API routes — API key aman di `.env`
- **Prompt Enhancement**: User prompt → Seed-1.8 improve → Enhanced prompt → Seedream generate (default ON, user bisa toggle OFF)
- **Output Format**: Gambar original disimpan sekali, konversi ke PNG/JPEG/WebP saat download via `sharp`
- **Theme**: Dark mode only, UI dalam Bahasa Indonesia
- **Testing**: TDD dengan Vitest

**Research Findings**:
- BytePlus ARK API adalah OpenAI-compatible format
- Image generation endpoint: `POST /images/generations` — params: model, prompt, size, response_format, watermark, image, n
- Text generation endpoint: `POST /chat/completions` — standard OpenAI chat format
- Size options: 1K, 2K, 4K
- Aspect ratios: auto, 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9
- Response: `{ created, data: [{ url, revised_prompt }] }`
- Auth: `Authorization: Bearer {API_KEY}`

### Metis Review
**Identified Gaps** (addressed):
- Deployment model: Diasumsikan persistent Node server (bukan serverless) — SQLite + local filesystem aman
- Prompt enhancement behavior: Default ON dengan toggle OFF di UI, jika enhancement gagal → fallback ke raw prompt
- Output count: Single image (n=1) untuk v1
- History deletion: Tidak ada delete di v1 (append-only gallery)
- Upload limits: Max 10 referensi, max 10MB per file, hanya JPEG/PNG/WebP
- Package manager: `pnpm` sebagai standar
- Error handling: Moderation error → user-friendly message, 429 rate limit → retryable error
- Double-submit prevention: Disable button saat loading
- Orphan file handling: Tidak di v1, cleanup manual jika perlu

---

## Work Objectives

### Core Objective
Membangun aplikasi web single-user untuk generasi gambar AI dengan prompt enhancement, mendukung text-to-image dan image-to-image, dengan history persisten dan gallery.

### Concrete Deliverables
- Next.js application dengan dark mode UI dalam Bahasa Indonesia
- 4 API routes: `/api/prompt/enhance`, `/api/generations`, `/api/history`, `/api/history/[id]/download`
- SQLite database untuk history
- Local image storage (`uploads/` directory)
- Halaman utama dengan form generator, gallery, dan prompt templates

### Definition of Done
- [ ] `pnpm lint` — zero errors
- [ ] `pnpm typecheck` — zero errors
- [ ] `pnpm vitest run` — all tests pass
- [ ] `pnpm build` — successful production build
- [ ] API routes functional (curl tests pass)
- [ ] UI renders correctly in browser (Playwright verification)

### Must Have
- Server-side API proxy (API key NEVER exposed to client)
- Download remote BytePlus image assets to local storage BEFORE returning to UI
- Format conversion via `sharp` tanpa mutasi file original
- Filesystem paths di SQLite, bukan binary blobs
- Bahasa Indonesia untuk semua UI text
- Dark mode only styling
- Prompt enhancement toggle (default ON, fallback ke raw prompt jika gagal)
- Double-submit prevention (disable button saat loading)
- Upload validation server-side: max 10 files, max 10MB/file, hanya JPEG/PNG/WebP
- TDD: test ditulis SEBELUM implementasi

### Must NOT Have (Guardrails)
- ❌ User authentication/registration
- ❌ Public gallery sharing atau social features
- ❌ Billing system atau usage tracking
- ❌ Multi-user support atau per-user isolation
- ❌ Cloud storage (S3/R2) — local storage only
- ❌ WebSockets, background workers, atau job queues
- ❌ Canvas editing, masking, upscaling, atau finetune
- ❌ Advanced gallery features (folders, tags, search, favorites, bulk actions)
- ❌ Delete/archive/retry di history (v1 append-only)
- ❌ Admin dashboard atau config UI
- ❌ Mobile-native app (web responsive cukup)
- ❌ Batch/multi-output generation (n > 1)
- ❌ Prompt marketplace atau template community

---

## Verification Strategy

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: NO (greenfield — akan di-setup)
- **Automated tests**: TDD (Red-Green-Refactor)
- **Framework**: Vitest untuk unit/integration, Playwright untuk browser E2E
- **Each task**: Tulis test dulu (RED) → implementasi (GREEN) → refactor

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **API/Backend**: Use Bash (curl) — Send requests, assert status + response fields
- **Frontend/UI**: Use Playwright (playwright skill) — Navigate, interact, assert DOM, screenshot
- **Library/Module**: Use Bash (pnpm vitest run) — Run tests, compare output

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1a (Foundation Scaffold — Start Immediately, 1 task):
└── Task 1: Next.js scaffold + tooling setup [quick]

Wave 1b (Foundation Config — After Task 1, 4 parallel tasks):
├── Task 2: Prisma + SQLite schema + migrations [quick]
├── Task 3: Shared TypeScript types + config contracts [quick]
├── Task 4: Environment validation + config module [quick]
└── Task 5: shadcn/ui + Tailwind dark theme setup [visual-engineering]

Wave 2 (Backend Services — After Wave 1b):
├── Task 6: BytePlus API client wrapper (depends: 3, 4) [deep]
├── Task 7: Prompt enhancement service (depends: 6) [deep]
├── Task 8: Image generation service (depends: 6) [deep]
├── Task 9: Local file storage service (depends: 3) [coding]
└── Task 10: History repository / Prisma CRUD (depends: 2, 3) [coding]

Wave 3 (API Routes — After Wave 2):
├── Task 11: POST /api/prompt/enhance (depends: 7) [coding]
├── Task 12: POST /api/generations (depends: 8, 9, 10) [deep]
├── Task 13: GET /api/history (depends: 10) [coding]
└── Task 14: GET /api/history/[id]/download (depends: 9, 10) [coding]

Wave 4 (UI Components — After Wave 1b, parallel with Wave 2-3):
├── Task 15: Layout shell + navigation (depends: 5) [visual-engineering]
├── Task 16: Prompt input + enhancement toggle component (depends: 5) [visual-engineering]
├── Task 17: Generation options panel (aspect ratio, quality, format) (depends: 5) [visual-engineering]
├── Task 18: Reference image upload component (depends: 5) [visual-engineering]
└── Task 19: Prompt templates/helper panel (depends: 5) [visual-engineering]

Wave 5 (UI Integration — After Wave 3 + Wave 4):
├── Task 20: Generator page — integrate form + API calls (depends: 11-14, 15-19) [deep]
├── Task 21: Gallery/history grid — integrate with /api/history (depends: 13, 15) [visual-engineering]
├── Task 22: Download dialog — format selector + download action (depends: 14, 21) [visual-engineering]
└── Task 23: Error states + loading states + empty states (depends: 20, 21) [visual-engineering]

Wave 6 (Verification — After ALL):
├── Task 24: E2E browser tests with Playwright (depends: 20-23) [deep]
└── Task 25: Build verification + final lint/typecheck (depends: 24) [quick]

Wave FINAL (Independent Review — After ALL tasks):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA via Playwright (unspecified-high)
└── Task F4: Scope fidelity check (deep)

Critical Path: Task 1 → Task 3 → Task 6 → Task 8 → Task 12 → Task 20 → Task 24 → F1-F4
Parallel Speedup: ~65% faster than sequential
Max Concurrent: 5 (Wave 1b + Wave 4)
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|-----------|--------|------|
| 1 | — | 2, 3, 4, 5 | 1a |
| 2 | 1 | 10 | 1b |
| 3 | 1 | 6, 7, 8, 9, 10 | 1b |
| 4 | 1 | 6 | 1b |
| 5 | 1 | 15-19 | 1b |
| 6 | 3, 4 | 7, 8 | 2 |
| 7 | 6 | 11 | 2 |
| 8 | 6 | 12 | 2 |
| 9 | 3 | 12, 14 | 2 |
| 10 | 2, 3 | 12, 13, 14 | 2 |
| 11 | 7 | 20 | 3 |
| 12 | 8, 9, 10 | 20 | 3 |
| 13 | 10 | 21 | 3 |
| 14 | 9, 10 | 22 | 3 |
| 15 | 5 | 20, 21 | 4 |
| 16 | 5 | 20 | 4 |
| 17 | 5 | 20 | 4 |
| 18 | 5 | 20 | 4 |
| 19 | 5 | 20 | 4 |
| 20 | 11-14, 15-19 | 23, 24 | 5 |
| 21 | 13, 15 | 22, 23, 24 | 5 |
| 22 | 14, 21 | 23, 24 | 5 |
| 23 | 20, 21 | 24 | 5 |
| 24 | 20-23 | 25 | 6 |
| 25 | 24 | F1-F4 | 6 |
| F1-F4 | 25 | — | FINAL |

### Agent Dispatch Summary

- **Wave 1a**: **1 task** — T1 → `quick` (must complete before Wave 1b)
- **Wave 1b**: **4 tasks** — T2-T4 → `quick`, T5 → `visual-engineering`
- **Wave 2**: **5 tasks** — T6-T8 → `deep`, T9-T10 → `coding`
- **Wave 3**: **4 tasks** — T11 → `coding`, T12 → `deep`, T13-T14 → `coding`
- **Wave 4**: **5 tasks** — T15-T19 → `visual-engineering`
- **Wave 5**: **4 tasks** — T20 → `deep`, T21-T23 → `visual-engineering`
- **Wave 6**: **2 tasks** — T24 → `deep`, T25 → `quick`
- **FINAL**: **4 tasks** — F1 → `oracle`, F2-F3 → `unspecified-high`, F4 → `deep`

---

## TODOs
> Implementation + Test = ONE Task. Never separate.
> EVERY task MUST have: Recommended Agent Profile + Parallelization info + QA Scenarios.
> **A task WITHOUT QA Scenarios is INCOMPLETE. No exceptions.**

### Wave 1a — Foundation Scaffold (Start Immediately, 1 task)

- [x] 1. Next.js Scaffold + Tooling Setup

  **What to do**:
  - Inisialisasi project Next.js 15 (App Router) dengan `pnpm create next-app@latest web-image --typescript --tailwind --app --src-dir --eslint`
  - Konfigurasi `tsconfig.json` — strict mode, path aliases (`@/` → `src/`)
  - Konfigurasi `next.config.ts` — output standalone, allowed image domains
  - Install dev dependencies: `vitest @testing-library/react @testing-library/jest-dom happy-dom @playwright/test`
  - Setup Vitest config (`vitest.config.ts`) dengan happy-dom environment
  - Setup Playwright config (`playwright.config.ts`) — baseURL localhost:3000
  - Tambahkan scripts ke package.json: `test`, `test:watch`, `typecheck`, `lint`
  - Buat `.env.example` dengan placeholder: `ARK_API_KEY=your_api_key_here`, `ARK_BASE_URL=https://ark.ap-southeast.bytepluses.com/api/v3`
  - Buat `.gitignore` lengkap (node_modules, .next, .env, uploads/, prisma/*.db)
  - Tulis test sederhana: `src/__tests__/setup.test.ts` — verify Vitest berjalan (`expect(true).toBe(true)`)

  **Must NOT do**:
  - Jangan install shadcn/ui di task ini (Task 5 menangani itu)
  - Jangan setup database (Task 2 menangani itu)
  - Jangan buat komponen UI apapun

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Scaffolding standar Next.js, konfigurasi tooling — task familiar tanpa logika kompleks
  - **Skills**: []
    - Tidak perlu skill spesial — scaffolding standar
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Belum perlu — ini hanya setup awal, bukan arsitektur

  **Parallelization**:
  - **Can Run In Parallel**: NO (must complete first)
  - **Parallel Group**: Wave 1a (solo)
  - **Blocks**: Tasks 2, 3, 4, 5 (semua Wave 1b membutuhkan scaffold)
  - **Blocked By**: None (start immediately)

  **References**:

  **Pattern References**:
  - Tidak ada — project greenfield

  **External References**:
  - Next.js 15 docs: `https://nextjs.org/docs/getting-started/installation`
  - Vitest docs: `https://vitest.dev/guide/`
  - Playwright docs: `https://playwright.dev/docs/intro`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/__tests__/setup.test.ts`
  - [ ] `pnpm vitest run` → PASS (1 test, 0 failures)

  **QA Scenarios:**

  ```
  Scenario: Verify project builds successfully
    Tool: Bash
    Preconditions: pnpm install completed
    Steps:
      1. Run `pnpm build`
      2. Assert exit code 0
      3. Assert `.next/` directory exists
    Expected Result: Build completes with exit code 0, .next/ directory created
    Failure Indicators: Non-zero exit code, TypeScript errors, missing dependencies
    Evidence: .sisyphus/evidence/task-1-build-success.txt

  Scenario: Verify Vitest runs
    Tool: Bash
    Preconditions: pnpm install completed
    Steps:
      1. Run `pnpm vitest run`
      2. Assert output contains '1 passed'
      3. Assert exit code 0
    Expected Result: 1 test passes
    Failure Indicators: vitest not found, test fails, config error
    Evidence: .sisyphus/evidence/task-1-vitest-run.txt

  Scenario: Verify .env.example exists with required vars
    Tool: Bash
    Preconditions: Project scaffolded
    Steps:
      1. Run `cat .env.example`
      2. Assert output contains 'ARK_API_KEY'
      3. Assert output contains 'ARK_BASE_URL'
    Expected Result: .env.example contains both required environment variable placeholders
    Failure Indicators: File missing, variables missing
    Evidence: .sisyphus/evidence/task-1-env-example.txt
  ```

  **Commit**: YES (Commit #1)
  - Message: `chore: scaffold next.js app with vitest and playwright config`
  - Files: `package.json, tsconfig.json, next.config.ts, vitest.config.ts, playwright.config.ts, .env.example, .gitignore, src/__tests__/setup.test.ts`
  - Pre-commit: `pnpm vitest run && pnpm typecheck`

- [x] 2. Prisma + SQLite Schema + Migrations

  **What to do**:
  - Install Prisma: `pnpm add prisma @prisma/client && pnpm prisma init --datasource-provider sqlite`
  - Definisikan schema di `prisma/schema.prisma`:
    ```prisma
    model Generation {
      id            Int      @id @default(autoincrement())
      prompt        String
      enhancedPrompt String?
      model         String   @default("seedream-4-5-251128")
      aspectRatio   String   @default("1:1")
      quality       String   @default("2K")
      imagePath     String
      originalUrl   String?
      revisedPrompt String?
      referenceImagePath String?
      width         Int?
      height        Int?
      createdAt     DateTime @default(now())
    }
    ```
  - Jalankan `pnpm prisma migrate dev --name init`
  - Buat Prisma client singleton: `src/lib/prisma.ts` (pattern: global instance untuk development hot-reload)
  - Tulis test: `src/__tests__/prisma-schema.test.ts` — verify schema generate berhasil, model fields sesuai

  **Must NOT do**:
  - Jangan buat repository/CRUD layer (Task 10)
  - Jangan buat API routes
  - Jangan tambahkan seed data

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Setup Prisma standar dengan satu model sederhana
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Satu model saja, tidak perlu arsitektur database kompleks

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1b (with Tasks 3, 4, 5)
  - **Blocks**: Task 10 (History Repository)
  - **Blocked By**: Task 1 (needs package.json exist)

  **References**:

  **External References**:
  - Prisma SQLite docs: `https://www.prisma.io/docs/getting-started/setup-prisma/start-from-scratch/relational-databases-typescript-sqlite`
  - Prisma client singleton pattern: `https://www.prisma.io/docs/orm/more/help-and-troubleshooting/help-articles/nextjs-prisma-client-dev-practices`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/__tests__/prisma-schema.test.ts`
  - [ ] `pnpm vitest run src/__tests__/prisma-schema.test.ts` → PASS

  **QA Scenarios:**

  ```
  Scenario: Verify Prisma migration runs successfully
    Tool: Bash
    Preconditions: Prisma installed, schema.prisma defined
    Steps:
      1. Run `pnpm prisma migrate dev --name verify`
      2. Assert exit code 0
      3. Assert `prisma/dev.db` file exists
    Expected Result: Migration completes, SQLite database file created
    Failure Indicators: Migration error, schema validation failure
    Evidence: .sisyphus/evidence/task-2-migration.txt

  Scenario: Verify Prisma client generates with correct model
    Tool: Bash
    Preconditions: Migration completed
    Steps:
      1. Run `pnpm prisma generate`
      2. Assert exit code 0
      3. Run `pnpm vitest run src/__tests__/prisma-schema.test.ts`
      4. Assert test passes verifying Generation model exists
    Expected Result: Prisma client generated, Generation model accessible
    Failure Indicators: generate fails, model not found in client
    Evidence: .sisyphus/evidence/task-2-prisma-generate.txt
  ```

  **Commit**: YES (Commit #2)
  - Message: `chore: setup prisma with sqlite schema and migrations`
  - Files: `prisma/schema.prisma, prisma/migrations/*, src/lib/prisma.ts, src/__tests__/prisma-schema.test.ts`
  - Pre-commit: `pnpm prisma generate && pnpm vitest run src/__tests__/prisma-schema.test.ts`

- [x] 3. Shared TypeScript Types + Config Contracts

  **What to do**:
  - Buat `src/types/api.ts` — tipe untuk BytePlus API request/response:
    ```typescript
    // Request types
    export interface ImageGenerationRequest {
      prompt: string;
      model?: string;
      size?: '1K' | '2K' | '4K';
      aspectRatio?: AspectRatio;
      responseFormat?: 'url' | 'b64_json';
      watermark?: boolean;
      image?: string; // base64 for img2img
      n?: number;
    }
    export type AspectRatio = 'auto' | '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '4:5' | '5:4' | '9:16' | '16:9' | '21:9';
    export type Quality = '1K' | '2K' | '4K';
    export type OutputFormat = 'png' | 'jpeg' | 'webp';
    // Response types
    export interface ImageGenerationResponse { ... }
    export interface PromptEnhanceRequest { prompt: string; }
    export interface PromptEnhanceResponse { enhancedPrompt: string; }
    ```
  - Buat `src/types/generation.ts` — tipe untuk internal app (history, gallery):
    ```typescript
    export interface GenerationRecord { id: number; prompt: string; enhancedPrompt?: string; ... }
    export interface GenerationFormData { prompt: string; aspectRatio: AspectRatio; quality: Quality; enhance: boolean; referenceImage?: File; }
    ```
  - Buat `src/types/index.ts` — barrel export
  - Tulis test: `src/__tests__/types.test.ts` — verify tipe compile tanpa error (type-level test via `expectTypeOf`)

  **Must NOT do**:
  - Jangan implementasi logic apapun — hanya type definitions
  - Jangan import dari module yang belum ada

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Hanya type definitions, tanpa logika — straightforward
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `stack-connector`: Bukan sinkronisasi frontend-backend — ini definisi awal

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1b (with Tasks 2, 4, 5)
  - **Blocks**: Tasks 6, 7, 8, 9, 10 (semua service di Wave 2 butuh types)
  - **Blocked By**: Task 1 (needs tsconfig)

  **References**:

  **External References**:
  - BytePlus ARK API response format: Lihat draft `src/types/api.ts` di atas — berdasarkan riset API
  - Vitest `expectTypeOf`: `https://vitest.dev/api/expect-typeof.html`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/__tests__/types.test.ts`
  - [ ] `pnpm vitest run src/__tests__/types.test.ts` → PASS
  - [ ] `pnpm typecheck` → 0 errors

  **QA Scenarios:**

  ```
  Scenario: Verify types compile correctly
    Tool: Bash
    Preconditions: TypeScript types defined
    Steps:
      1. Run `pnpm typecheck`
      2. Assert exit code 0
      3. Assert no type errors in output
    Expected Result: All type files compile without errors
    Failure Indicators: Type errors, missing exports, circular imports
    Evidence: .sisyphus/evidence/task-3-typecheck.txt

  Scenario: Verify barrel exports all types
    Tool: Bash
    Preconditions: All type files created
    Steps:
      1. Run `pnpm vitest run src/__tests__/types.test.ts`
      2. Assert tests verify all exported types exist
    Expected Result: All types importable from @/types
    Failure Indicators: Import errors, missing exports
    Evidence: .sisyphus/evidence/task-3-types-test.txt
  ```

  **Commit**: YES (part of Commit #3)
  - Message: `feat: add shared types, config validation, and env schema`
  - Files: `src/types/api.ts, src/types/generation.ts, src/types/index.ts, src/__tests__/types.test.ts`
  - Pre-commit: `pnpm typecheck`

- [x] 4. Environment Validation + Config Module

  **What to do**:
  - Install zod: `pnpm add zod`
  - Buat `src/lib/config.ts`:
    ```typescript
    import { z } from 'zod';
    const envSchema = z.object({
      ARK_API_KEY: z.string().min(1, 'ARK_API_KEY wajib diisi'),
      ARK_BASE_URL: z.string().url().default('https://ark.ap-southeast.bytepluses.com/api/v3'),
      IMAGE_MODEL: z.string().default('seedream-4-5-251128'),
      ENHANCE_MODEL: z.string().default('seed-1-8-251228'),
      UPLOAD_DIR: z.string().default('uploads'),
      MAX_FILE_SIZE_MB: z.coerce.number().default(10),
      MAX_REFERENCE_IMAGES: z.coerce.number().default(10),
    });
    export const config = envSchema.parse(process.env);
    export type Config = z.infer<typeof envSchema>;
    ```
  - Tulis test: `src/__tests__/config.test.ts`:
    - RED: Test bahwa missing ARK_API_KEY throws ZodError
    - RED: Test bahwa valid env returns Config object dengan defaults
    - GREEN: Implementasi config.ts

  **Must NOT do**:
  - Jangan hardcode API key
  - Jangan buat .env file dengan real key (hanya .env.example)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Satu file config dengan Zod validation — simple dan standar
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Terlalu berat untuk satu config file

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1b (with Tasks 2, 3, 5)
  - **Blocks**: Task 6 (BytePlus client butuh config)
  - **Blocked By**: Task 1 (needs package.json for zod install)

  **References**:

  **External References**:
  - Zod docs: `https://zod.dev/?id=basic-usage`
  - Next.js env variables: `https://nextjs.org/docs/app/building-your-application/configuring/environment-variables`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/__tests__/config.test.ts`
  - [ ] `pnpm vitest run src/__tests__/config.test.ts` → PASS (2+ tests)

  **QA Scenarios:**

  ```
  Scenario: Missing ARK_API_KEY throws validation error
    Tool: Bash
    Preconditions: No .env file or ARK_API_KEY unset
    Steps:
      1. Run `pnpm vitest run src/__tests__/config.test.ts`
      2. Assert test 'throws ZodError when ARK_API_KEY missing' passes
    Expected Result: ZodError thrown with message containing 'ARK_API_KEY'
    Failure Indicators: No error thrown, wrong error type
    Evidence: .sisyphus/evidence/task-4-config-validation.txt

  Scenario: Valid env returns config with defaults
    Tool: Bash
    Preconditions: ARK_API_KEY set in test
    Steps:
      1. Run `pnpm vitest run src/__tests__/config.test.ts`
      2. Assert test 'returns config with defaults' passes
      3. Assert defaults: ARK_BASE_URL matches bytepluses URL, IMAGE_MODEL is seedream-4-5-251128
    Expected Result: Config object with all fields populated (explicit + defaults)
    Failure Indicators: Missing defaults, wrong default values
    Evidence: .sisyphus/evidence/task-4-config-defaults.txt
  ```

  **Commit**: YES (part of Commit #3)
  - Message: `feat: add shared types, config validation, and env schema`
  - Files: `src/lib/config.ts, src/__tests__/config.test.ts`
  - Pre-commit: `pnpm vitest run src/__tests__/config.test.ts`

- [x] 5. shadcn/ui + Tailwind Dark Theme Setup

  **What to do**:
  - Inisialisasi shadcn/ui: `pnpm dlx shadcn@latest init` — pilih dark theme default, CSS variables, alias `@/components`
  - Install komponen shadcn yang diperlukan:
    ```bash
    pnpm dlx shadcn@latest add button card input textarea select slider label separator toast dialog dropdown-menu tabs badge scroll-area tooltip switch toggle-group skeleton radio-group
    ```
  - Konfigurasi `tailwind.config.ts` — dark mode `class`, extend tema jika perlu
  - Buat `src/app/globals.css` — dark-only CSS variables (hapus light theme vars, paksa dark)
  - Konfigurasi `src/app/layout.tsx` — set `<html class="dark">`, tambahkan font (Inter), metadata dalam Bahasa Indonesia
  - Buat `src/lib/utils.ts` — `cn()` utility dari shadcn (class merger)
  - Tulis test: `src/__tests__/theme.test.ts` — verify dark mode class applied

  **Must NOT do**:
  - Jangan buat light mode theme atau toggle — dark only
  - Jangan buat halaman atau komponen fungsional — hanya setup dan layout shell kosong
  - Jangan tambahkan navigasi kompleks

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Setup design system dan theming — domain visual
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Diperlukan untuk konfigurasi shadcn/ui yang tepat dengan dark theme
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Belum perlu arsitektur — hanya setup theme

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1b (with Tasks 2, 3, 4)
  - **Blocks**: Tasks 15, 16, 17, 18, 19 (semua UI components di Wave 4)
  - **Blocked By**: Task 1 (needs Next.js scaffold)

  **References**:

  **External References**:
  - shadcn/ui installation: `https://ui.shadcn.com/docs/installation/next`
  - shadcn/ui theming: `https://ui.shadcn.com/docs/theming`
  - Tailwind dark mode: `https://tailwindcss.com/docs/dark-mode`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/__tests__/theme.test.ts`
  - [ ] `pnpm vitest run src/__tests__/theme.test.ts` → PASS

  **QA Scenarios:**

  ```
  Scenario: Verify dark mode is default and only theme
    Tool: Playwright
    Preconditions: Dev server running (`pnpm dev`)
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert `document.documentElement.classList.contains('dark')` is true
      3. Assert `<html>` has class 'dark'
      4. Take screenshot
    Expected Result: Page loads with dark background, html has 'dark' class
    Failure Indicators: Light background, missing 'dark' class
    Evidence: .sisyphus/evidence/task-5-dark-theme.png

  Scenario: Verify shadcn/ui components are importable
    Tool: Bash
    Preconditions: shadcn/ui installed
    Steps:
      1. Run `pnpm typecheck`
      2. Assert no import errors for @/components/ui/button
    Expected Result: All shadcn components importable without error
    Failure Indicators: Module not found, path alias broken
    Evidence: .sisyphus/evidence/task-5-shadcn-imports.txt
  ```

  **Commit**: YES (part of Commit #1)
  - Message: `chore: scaffold next.js app with tailwind and shadcn/ui`
  - Files: `tailwind.config.ts, src/app/globals.css, src/app/layout.tsx, src/lib/utils.ts, src/components/ui/*, src/__tests__/theme.test.ts`
  - Pre-commit: `pnpm typecheck`

### Wave 2 — Backend Services (After Wave 1b, 5 parallel tasks)

- [x] 6. BytePlus API Client Wrapper

  **What to do**:
  - Buat `src/services/byteplus-client.ts` — HTTP client wrapper untuk BytePlus ARK API:
    - Constructor menerima config (apiKey, baseUrl)
    - Method `generateImage(params: ImageGenerationRequest): Promise<ImageGenerationResponse>`
      - POST ke `{baseUrl}/images/generations` dengan header `Authorization: Bearer {apiKey}`
      - Map field names: `aspectRatio` → `aspect_ratio`, `responseFormat` → `response_format`
      - Default `response_format: 'url'`, `watermark: false`, `n: 1`
    - Method `chatCompletion(messages: ChatMessage[]): Promise<string>`
      - POST ke `{baseUrl}/chat/completions` untuk prompt enhancement
      - Return `choices[0].message.content`
    - Error handling: Tangkap HTTP errors, parse error body, throw typed errors
    - Gunakan native `fetch` (Node 18+ built-in, tidak perlu axios)
  - Buat `src/services/byteplus-client.test.ts` (TDD):
    - RED: Test `generateImage` mengirim request dengan header dan body yang benar (mock fetch)
    - RED: Test `chatCompletion` mengirim request dan return content dari response
    - RED: Test error handling — non-200 response throws BytePlusApiError
    - RED: Test 429 rate limit response throws retryable error
    - GREEN: Implementasi byteplus-client.ts
    - REFACTOR: Extract constants, clean up

  **Must NOT do**:
  - Jangan hardcode API key — ambil dari config
  - Jangan install axios/got — gunakan native fetch
  - Jangan implementasi retry logic di sini (Task 8 jika diperlukan)
  - Jangan proses/simpan gambar — hanya return raw API response

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Integrasi API eksternal dengan error handling yang perlu dipikirkan matang
  - **Skills**: [`backend-architect`]
    - `backend-architect`: Dibutuhkan untuk desain API client yang clean dengan error handling yang proper
  - **Skills Evaluated but Omitted**:
    - `api-test-pro`: Belum perlu — ini unit test biasa, bukan load/security test

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 7, 8, 9, 10) — tapi Task 7 dan 8 depend pada Task 6
  - **Blocks**: Tasks 7 (prompt enhance service), 8 (image gen service)
  - **Blocked By**: Tasks 3 (types), 4 (config)

  **References**:

  **Pattern References**:
  - `src/types/api.ts:ImageGenerationRequest` — Request type contract (dari Task 3)
  - `src/types/api.ts:ImageGenerationResponse` — Response type contract
  - `src/lib/config.ts:config` — Config object dengan ARK_API_KEY dan ARK_BASE_URL

  **API/Type References**:
  - BytePlus image gen endpoint: `POST {base_url}/images/generations` — OpenAI-compatible, fields: model, prompt, size, response_format, watermark, image, n, aspect_ratio
  - BytePlus chat endpoint: `POST {base_url}/chat/completions` — OpenAI-compatible, fields: model, messages
  - Auth: `Authorization: Bearer {api_key}` header
  - Response shape: `{ created: number, data: [{ url: string, revised_prompt?: string }] }`

  **External References**:
  - BytePlus Seedream tutorial: `https://docs.byteplus.com/en/docs/ModelArk/1824121`
  - BytePlus text gen docs: `https://docs.byteplus.com/en/docs/ModelArk/1399009`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/services/byteplus-client.test.ts`
  - [ ] `pnpm vitest run src/services/byteplus-client.test.ts` → PASS (4+ tests)

  **QA Scenarios:**

  ```
  Scenario: Client sends correct headers and body to image generation endpoint
    Tool: Bash
    Preconditions: Tests written with mocked fetch
    Steps:
      1. Run `pnpm vitest run src/services/byteplus-client.test.ts`
      2. Assert test verifying fetch called with correct URL: `{baseUrl}/images/generations`
      3. Assert test verifying Authorization header: `Bearer test-key`
      4. Assert test verifying body contains: model, prompt, response_format, watermark, n
    Expected Result: All 4 assertions pass, fetch mock called correctly
    Failure Indicators: Wrong URL construction, missing headers, incorrect body mapping
    Evidence: .sisyphus/evidence/task-6-client-headers.txt

  Scenario: Client throws typed error on non-200 response
    Tool: Bash
    Preconditions: Tests with mocked fetch returning 400/429/500
    Steps:
      1. Run `pnpm vitest run src/services/byteplus-client.test.ts`
      2. Assert test for 400 throws BytePlusApiError with status 400
      3. Assert test for 429 throws error marked as retryable
      4. Assert test for 500 throws BytePlusApiError with status 500
    Expected Result: Errors correctly typed and contain status code + message
    Failure Indicators: Generic Error instead of BytePlusApiError, missing status code
    Evidence: .sisyphus/evidence/task-6-error-handling.txt
  ```

  **Commit**: YES (Commit #4)
  - Message: `feat: add byteplus api client and prompt enhancement service`
  - Files: `src/services/byteplus-client.ts, src/services/byteplus-client.test.ts`
  - Pre-commit: `pnpm vitest run src/services/byteplus-client.test.ts`

- [x] 7. Prompt Enhancement Service

  **What to do**:
  - Buat `src/services/prompt-enhance.ts`:
    - Function `enhancePrompt(rawPrompt: string, client: BytePlusClient): Promise<PromptEnhanceResponse>`
    - Compose system message: instruksi untuk Seed-1.8 agar memperkaya prompt gambar dalam bahasa yang sama dengan user input
    - System prompt contoh: `"You are an expert image generation prompt engineer. Enhance the following prompt to create more detailed, vivid, and artistically rich descriptions suitable for AI image generation. Keep the same language as the user's input. Return only the enhanced prompt without explanations."`
    - Call `client.chatCompletion()` dengan model `seed-1-8-251228`
    - Return `{ enhancedPrompt: result }`
    - Error handling: Jika enhancement gagal, return `{ enhancedPrompt: rawPrompt }` (fallback ke raw)
  - Buat `src/services/prompt-enhance.test.ts` (TDD):
    - RED: Test successful enhancement returns enhanced prompt
    - RED: Test fallback — when chatCompletion throws, returns original prompt
    - RED: Test system message contains correct instructions
    - GREEN: Implementasi prompt-enhance.ts

  **Must NOT do**:
  - Jangan hardcode model name — ambil dari config
  - Jangan throw error ke caller — SELALU fallback ke raw prompt
  - Jangan cache hasil (v1 simplicity)

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Perlu crafting system prompt yang bagus dan error handling fallback yang robust
  - **Skills**: [`backend-architect`]
    - `backend-architect`: Desain service dengan fallback behavior yang proper
  - **Skills Evaluated but Omitted**:
    - `ai-integration-engineer`: Ini bukan RAG/vector search — hanya chat completion call

  **Parallelization**:
  - **Can Run In Parallel**: NO (depends on Task 6)
  - **Parallel Group**: Wave 2 (sequential after Task 6, parallel with Task 8)
  - **Blocks**: Task 11 (API route /api/prompt/enhance)
  - **Blocked By**: Task 6 (BytePlus client)

  **References**:

  **Pattern References**:
  - `src/services/byteplus-client.ts:chatCompletion()` — Method yang dipanggil untuk LLM call (dari Task 6)
  - `src/types/api.ts:PromptEnhanceResponse` — Return type contract (dari Task 3)
  - `src/lib/config.ts:config.ENHANCE_MODEL` — Model name 'seed-1-8-251228' (dari Task 4)

  **External References**:
  - BytePlus text generation: `https://docs.byteplus.com/en/docs/ModelArk/1399009`
  - OpenAI chat completions format: messages array dengan system + user roles

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/services/prompt-enhance.test.ts`
  - [ ] `pnpm vitest run src/services/prompt-enhance.test.ts` → PASS (3+ tests)

  **QA Scenarios:**

  ```
  Scenario: Successful prompt enhancement
    Tool: Bash
    Preconditions: Mocked BytePlusClient.chatCompletion returning enhanced text
    Steps:
      1. Run `pnpm vitest run src/services/prompt-enhance.test.ts`
      2. Assert test 'returns enhanced prompt from LLM' passes
      3. Assert chatCompletion called with model 'seed-1-8-251228'
      4. Assert system message contains 'prompt engineer' instruction
    Expected Result: Enhanced prompt returned from LLM response
    Failure Indicators: Wrong model used, missing system message, raw prompt returned
    Evidence: .sisyphus/evidence/task-7-enhance-success.txt

  Scenario: Fallback to raw prompt on error
    Tool: Bash
    Preconditions: Mocked BytePlusClient.chatCompletion throwing error
    Steps:
      1. Run `pnpm vitest run src/services/prompt-enhance.test.ts`
      2. Assert test 'falls back to raw prompt on error' passes
      3. Assert return value equals original raw prompt
      4. Assert no error thrown to caller
    Expected Result: Original prompt returned, no exception propagated
    Failure Indicators: Error thrown to caller, empty string returned
    Evidence: .sisyphus/evidence/task-7-enhance-fallback.txt
  ```

  **Commit**: YES (part of Commit #4)
  - Message: `feat: add byteplus api client and prompt enhancement service`
  - Files: `src/services/prompt-enhance.ts, src/services/prompt-enhance.test.ts`
  - Pre-commit: `pnpm vitest run src/services/prompt-enhance.test.ts`

- [x] 8. Image Generation Service

  **What to do**:
  - Buat `src/services/image-generation.ts`:
    - Function `generateImage(params: GenerationFormData, client: BytePlusClient, storage: StorageService): Promise<GenerationResult>`
    - Orchestrate flow:
      1. Build `ImageGenerationRequest` dari `GenerationFormData`
      2. Jika ada referenceImage (img2img): Convert ke base64 string
      3. Call `client.generateImage(request)`
      4. Download gambar dari response URL menggunakan fetch
      5. Simpan gambar ke local storage via `storage.saveImage(buffer, filename)`
      6. Return `{ imagePath, revisedPrompt, originalUrl, width, height }`
    - Error handling: Wrap errors dengan context (generation step, download step, save step)
  - Buat `src/services/image-generation.test.ts` (TDD):
    - RED: Test successful text-to-image flow (mock client + storage)
    - RED: Test image-to-image with reference image (mock file to base64)
    - RED: Test download failure handling
    - RED: Test field mapping (aspectRatio → size parameter logic)
    - GREEN: Implementasi

  **Must NOT do**:
  - Jangan simpan gambar dalam format lain — simpan original as-is
  - Jangan implement retry — simpel untuk v1
  - Jangan implement format conversion (Task 14 handles via download route)

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Orchestration flow multi-step dengan error handling di setiap tahap
  - **Skills**: [`backend-architect`]
    - `backend-architect`: Multi-step orchestration dengan proper error context
  - **Skills Evaluated but Omitted**:
    - `code-maintainer`: Ini kode baru, bukan refactoring

  **Parallelization**:
  - **Can Run In Parallel**: NO (depends on Task 6)
  - **Parallel Group**: Wave 2 (sequential after Task 6, parallel with Task 7)
  - **Blocks**: Task 12 (API route /api/generations)
  - **Blocked By**: Task 6 (BytePlus client)

  **References**:

  **Pattern References**:
  - `src/services/byteplus-client.ts:generateImage()` — Client method untuk API call (dari Task 6)
  - `src/types/api.ts:ImageGenerationRequest` — Request shape ke BytePlus API (dari Task 3)
  - `src/types/generation.ts:GenerationFormData` — Input dari UI form (dari Task 3)

  **API/Type References**:
  - BytePlus response: `{ data: [{ url: 'https://...', revised_prompt: '...' }] }` — URL gambar yang perlu di-download
  - Size mapping: quality '1K'/'2K'/'4K' maps langsung ke API `size` field
  - Aspect ratio: dikirim sebagai `aspect_ratio` string ke API

  **External References**:
  - BytePlus Seedream: `https://docs.byteplus.com/en/docs/ModelArk/1824121`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/services/image-generation.test.ts`
  - [ ] `pnpm vitest run src/services/image-generation.test.ts` → PASS (4+ tests)

  **QA Scenarios:**

  ```
  Scenario: Successful text-to-image generation flow
    Tool: Bash
    Preconditions: Mocked BytePlusClient and StorageService
    Steps:
      1. Run `pnpm vitest run src/services/image-generation.test.ts`
      2. Assert test 'generates image and saves to storage' passes
      3. Assert client.generateImage called with correct params
      4. Assert storage.saveImage called with downloaded buffer
      5. Assert returned imagePath starts with configured upload dir
    Expected Result: Full flow completes: generate → download → save → return path
    Failure Indicators: Missing step in flow, wrong params passed
    Evidence: .sisyphus/evidence/task-8-text-to-image.txt

  Scenario: Image-to-image with reference image
    Tool: Bash
    Preconditions: Mocked reference image file
    Steps:
      1. Run `pnpm vitest run src/services/image-generation.test.ts`
      2. Assert test 'converts reference image to base64' passes
      3. Assert client.generateImage called with `image` field containing base64 string
    Expected Result: Reference image correctly encoded and sent to API
    Failure Indicators: Missing image field, incorrect base64 encoding
    Evidence: .sisyphus/evidence/task-8-img-to-img.txt
  ```

  **Commit**: YES (Commit #5)
  - Message: `feat: add image generation and storage services`
  - Files: `src/services/image-generation.ts, src/services/image-generation.test.ts`
  - Pre-commit: `pnpm vitest run src/services/image-generation.test.ts`

- [x] 9. Local File Storage Service

  **What to do**:
  - Install sharp: `pnpm add sharp && pnpm add -D @types/sharp`
  - Buat `src/services/storage.ts`:
    - Class `LocalStorageService` implementing interface `StorageService`:
      - `saveImage(buffer: Buffer, filename: string): Promise<string>` — Save buffer ke `{UPLOAD_DIR}/{timestamp}-{filename}`, return relative path
      - `getImage(path: string): Promise<Buffer>` — Read file dari path
      - `convertFormat(buffer: Buffer, format: OutputFormat, quality?: number): Promise<Buffer>` — Gunakan `sharp` untuk convert ke PNG/JPEG/WebP
      - `ensureUploadDir(): Promise<void>` — Buat UPLOAD_DIR jika belum ada
    - Filename: `{Date.now()}-{randomUUID().slice(0,8)}.{ext}` untuk uniqueness
    - Quality defaults: JPEG 85, WebP 80, PNG lossless
  - Buat `src/services/storage.test.ts` (TDD):
    - RED: Test saveImage creates file at correct path
    - RED: Test getImage reads file back
    - RED: Test convertFormat produces correct output format (verify magic bytes)
    - RED: Test ensureUploadDir creates directory
    - GREEN: Implementasi
    - Gunakan temp directory untuk test isolation

  **Must NOT do**:
  - Jangan store binary di database — hanya filesystem
  - Jangan hapus original saat convert — convert on-the-fly saat download
  - Jangan serve images via storage service — Next.js static serving handles itu

  **Recommended Agent Profile**:
  - **Category**: `coding`
    - Reason: File I/O + sharp library integration — straightforward coding task
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Terlalu berat — ini satu service dengan operasi file sederhana

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (parallel with Tasks 6, 7, 8, 10)
  - **Blocks**: Tasks 12 (generation route), 14 (download route)
  - **Blocked By**: Task 3 (types — OutputFormat type)

  **References**:

  **Pattern References**:
  - `src/types/api.ts:OutputFormat` — Type 'png' | 'jpeg' | 'webp' (dari Task 3)
  - `src/lib/config.ts:config.UPLOAD_DIR` — Upload directory path (dari Task 4)

  **External References**:
  - sharp docs: `https://sharp.pixelplumbing.com/api-output`
  - Node.js fs/promises: `https://nodejs.org/api/fs.html`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/services/storage.test.ts`
  - [ ] `pnpm vitest run src/services/storage.test.ts` → PASS (4+ tests)

  **QA Scenarios:**

  ```
  Scenario: Save and retrieve image file
    Tool: Bash
    Preconditions: Temp directory created for test
    Steps:
      1. Run `pnpm vitest run src/services/storage.test.ts`
      2. Assert test 'saves image buffer to filesystem' passes
      3. Assert test 'reads saved image back correctly' passes
      4. Assert saved file size matches input buffer size
    Expected Result: File saved and read back with identical content
    Failure Indicators: File not created, content mismatch, path error
    Evidence: .sisyphus/evidence/task-9-save-retrieve.txt

  Scenario: Convert image format with sharp
    Tool: Bash
    Preconditions: Test PNG buffer available
    Steps:
      1. Run `pnpm vitest run src/services/storage.test.ts`
      2. Assert test 'converts PNG to WebP' passes
      3. Assert test 'converts PNG to JPEG' passes
      4. Assert output buffer magic bytes match target format
    Expected Result: Format conversion produces valid output in target format
    Failure Indicators: Wrong format, corruption, sharp error
    Evidence: .sisyphus/evidence/task-9-format-convert.txt
  ```

  **Commit**: YES (part of Commit #5)
  - Message: `feat: add image generation and storage services`
  - Files: `src/services/storage.ts, src/services/storage.test.ts`
  - Pre-commit: `pnpm vitest run src/services/storage.test.ts`

- [x] 10. History Repository / Prisma CRUD

  **What to do**:
  - Buat `src/repositories/history.ts`:
    - Class `HistoryRepository`:
      - `create(data: CreateGenerationInput): Promise<GenerationRecord>` — Insert ke database
      - `findAll(options?: { limit?: number; offset?: number }): Promise<GenerationRecord[]>` — Query semua, ordered by createdAt DESC, with pagination
      - `findById(id: number): Promise<GenerationRecord | null>` — Single record by ID
      - `count(): Promise<number>` — Total count untuk pagination
    - Gunakan Prisma client dari `src/lib/prisma.ts`
  - Buat `src/repositories/history.test.ts` (TDD):
    - RED: Test create inserts record with all fields
    - RED: Test findAll returns records in DESC order with pagination
    - RED: Test findById returns correct record
    - RED: Test findById returns null for non-existent ID
    - GREEN: Implementasi
    - Gunakan in-memory SQLite atau test database file

  **Must NOT do**:
  - Jangan tambahkan delete/update/archive methods (v1 append-only)
  - Jangan implementasi search/filter (v1 simple list)
  - Jangan tambahkan caching

  **Recommended Agent Profile**:
  - **Category**: `coding`
    - Reason: CRUD operations standar dengan Prisma — straightforward
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: CRUD sederhana, satu model, tidak butuh arsitektur

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (parallel with Tasks 6, 7, 8, 9)
  - **Blocks**: Tasks 12, 13, 14 (API routes yang butuh data access)
  - **Blocked By**: Tasks 2 (Prisma schema), 3 (types)

  **References**:

  **Pattern References**:
  - `prisma/schema.prisma:Generation` — Database model schema (dari Task 2)
  - `src/lib/prisma.ts` — Prisma client singleton (dari Task 2)
  - `src/types/generation.ts:GenerationRecord` — Return type yang di-map dari Prisma model (dari Task 3)

  **External References**:
  - Prisma CRUD docs: `https://www.prisma.io/docs/orm/prisma-client/queries/crud`
  - Prisma pagination: `https://www.prisma.io/docs/orm/prisma-client/queries/pagination`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/repositories/history.test.ts`
  - [ ] `pnpm vitest run src/repositories/history.test.ts` → PASS (4+ tests)

  **QA Scenarios:**

  ```
  Scenario: Create and retrieve history record
    Tool: Bash
    Preconditions: Test database initialized
    Steps:
      1. Run `pnpm vitest run src/repositories/history.test.ts`
      2. Assert test 'creates generation record with all fields' passes
      3. Assert test 'findById returns created record' passes
      4. Assert created record has auto-generated id and createdAt
    Expected Result: Record created and retrievable with correct data
    Failure Indicators: Insert fails, missing fields, wrong types
    Evidence: .sisyphus/evidence/task-10-create-retrieve.txt

  Scenario: FindAll returns paginated results in DESC order
    Tool: Bash
    Preconditions: Multiple test records inserted
    Steps:
      1. Run `pnpm vitest run src/repositories/history.test.ts`
      2. Assert test 'findAll returns records in descending order' passes
      3. Assert test 'findAll respects limit and offset' passes
      4. Assert first record has newest createdAt
    Expected Result: Pagination works, newest records first
    Failure Indicators: Wrong order, pagination ignored, all records returned
    Evidence: .sisyphus/evidence/task-10-findall-pagination.txt
  ```

  **Commit**: YES (Commit #6)
  - Message: `feat: add history repository with prisma crud`
  - Files: `src/repositories/history.ts, src/repositories/history.test.ts`
  - Pre-commit: `pnpm vitest run src/repositories/history.test.ts`

### Wave 3 — API Routes (After Wave 2, 4 parallel tasks)

- [x] 11. POST /api/prompt/enhance Route

  **What to do**:
  - Buat `src/app/api/prompt/enhance/route.ts`:
    - Method POST — accept `{ prompt: string }`
    - Validasi request body dengan Zod: prompt wajib, minimal 1 karakter, max 2000 karakter
    - Buat BytePlusClient instance dengan config
    - Call `enhancePrompt(prompt, client)`
    - Return JSON `{ enhancedPrompt: string, originalPrompt: string }`
    - Error handling: 400 untuk invalid body, 500 untuk internal errors
  - Buat `src/app/api/prompt/enhance/route.test.ts` (TDD):
    - RED: Test valid prompt returns enhanced prompt
    - RED: Test empty prompt returns 400
    - RED: Test prompt > 2000 chars returns 400
    - GREEN: Implementasi route

  **Must NOT do**:
  - Jangan expose API key ke response
  - Jangan cache responses
  - Jangan accept method selain POST

  **Recommended Agent Profile**:
  - **Category**: `coding`
    - Reason: Standar Next.js API route dengan validasi — straightforward
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Satu endpoint sederhana, tidak perlu arsitektur

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 12, 13, 14)
  - **Blocks**: Task 20 (generator page integration)
  - **Blocked By**: Task 7 (prompt enhance service)

  **References**:

  **Pattern References**:
  - `src/services/prompt-enhance.ts:enhancePrompt()` — Service function yang dipanggil (dari Task 7)
  - `src/services/byteplus-client.ts:BytePlusClient` — Client instance untuk dependency injection (dari Task 6)
  - `src/lib/config.ts:config` — Config untuk client instantiation (dari Task 4)

  **External References**:
  - Next.js Route Handlers: `https://nextjs.org/docs/app/building-your-application/routing/route-handlers`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/app/api/prompt/enhance/route.test.ts`
  - [ ] `pnpm vitest run src/app/api/prompt/enhance/route.test.ts` → PASS (3+ tests)

  **QA Scenarios:**

  ```
  Scenario: Enhance prompt via API
    Tool: Bash (curl)
    Preconditions: Dev server running, .env configured with valid API key
    Steps:
      1. Run `curl -s -X POST http://localhost:3000/api/prompt/enhance -H 'content-type: application/json' -d '{"prompt":"seekor kucing astronot"}'`
      2. Parse response with jq: `.enhancedPrompt`
      3. Assert response status is 200
      4. Assert `.enhancedPrompt` is non-empty string
      5. Assert `.originalPrompt` equals 'seekor kucing astronot'
    Expected Result: 200 OK with enhancedPrompt (longer/richer than original) and originalPrompt
    Failure Indicators: 500 error, empty enhancedPrompt, missing originalPrompt field
    Evidence: .sisyphus/evidence/task-11-enhance-api.txt

  Scenario: Reject empty prompt
    Tool: Bash (curl)
    Preconditions: Dev server running
    Steps:
      1. Run `curl -s -w '%{http_code}' -X POST http://localhost:3000/api/prompt/enhance -H 'content-type: application/json' -d '{"prompt":""}'`
      2. Assert HTTP status is 400
      3. Assert response contains error message about prompt validation
    Expected Result: 400 Bad Request with validation error
    Failure Indicators: 200 OK returned, 500 error instead of 400
    Evidence: .sisyphus/evidence/task-11-empty-prompt.txt
  ```

  **Commit**: YES (Commit #7)
  - Message: `feat: add api routes for enhance, generate, history, download`
  - Files: `src/app/api/prompt/enhance/route.ts, src/app/api/prompt/enhance/route.test.ts`
  - Pre-commit: `pnpm vitest run src/app/api/prompt/enhance/route.test.ts`

- [x] 12. POST /api/generations Route

  **What to do**:
  - Buat `src/app/api/generations/route.ts`:
    - Method POST — accept multipart form data (karena bisa ada referenceImage):
      ```
      prompt: string (wajib)
      aspectRatio: AspectRatio (default '1:1')
      quality: Quality (default '2K')
      enhance: boolean (default true)
      referenceImage: File (optional)
      ```
    - Validasi:
      - prompt wajib, min 1 char, max 2000 chars
      - referenceImage: max 10MB, hanya JPEG/PNG/WebP
      - aspectRatio harus salah satu dari enum
      - quality harus salah satu dari '1K'/'2K'/'4K'
    - Flow:
      1. Jika `enhance === true`: call `/api/prompt/enhance` logic (langsung call service, bukan HTTP)
      2. Call `generateImage()` service
      3. Save result ke history via `HistoryRepository.create()`
      4. Return JSON `{ id, prompt, enhancedPrompt, imagePath, aspectRatio, quality, createdAt }`
    - Double-submit prevention: Tidak di backend (handled di UI), tapi validasi tetap idempotent
  - Buat `src/app/api/generations/route.test.ts` (TDD):
    - RED: Test successful text-to-image generation returns saved record
    - RED: Test with referenceImage (img2img) processes file correctly
    - RED: Test with enhance=false skips prompt enhancement
    - RED: Test invalid prompt returns 400
    - RED: Test oversized file returns 400 with clear message
    - GREEN: Implementasi

  **Must NOT do**:
  - Jangan implement batch generation (n > 1)
  - Jangan return base64 image data — hanya path
  - Jangan expose BytePlus API response raw ke client
  - Jangan implement rate limiting di sini (v1 no rate limit)

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Route paling kompleks — multipart upload, orchestration, validasi extensive
  - **Skills**: [`backend-architect`]
    - `backend-architect`: Orchestration multi-service (enhance → generate → save → history)
  - **Skills Evaluated but Omitted**:
    - `api-test-pro`: Unit tests cukup, bukan load/security testing

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 11, 13, 14)
  - **Blocks**: Task 20 (generator page integration)
  - **Blocked By**: Tasks 8 (image gen service), 9 (storage), 10 (history repo)

  **References**:

  **Pattern References**:
  - `src/services/image-generation.ts:generateImage()` — Main generation flow (dari Task 8)
  - `src/services/prompt-enhance.ts:enhancePrompt()` — Prompt enhancement (dari Task 7)
  - `src/services/storage.ts:LocalStorageService` — Image storage (dari Task 9)
  - `src/repositories/history.ts:HistoryRepository.create()` — Persist result (dari Task 10)
  - `src/types/api.ts:AspectRatio, Quality` — Enum types untuk validasi (dari Task 3)

  **API/Type References**:
  - Request: multipart/form-data dengan prompt, aspectRatio, quality, enhance, referenceImage
  - Response: `{ id: number, prompt: string, enhancedPrompt?: string, imagePath: string, aspectRatio: string, quality: string, createdAt: string }`

  **External References**:
  - Next.js route handler formData: `https://nextjs.org/docs/app/building-your-application/routing/route-handlers#request-body-formdata`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/app/api/generations/route.test.ts`
  - [ ] `pnpm vitest run src/app/api/generations/route.test.ts` → PASS (5+ tests)

  **QA Scenarios:**

  ```
  Scenario: Generate image via API (text-to-image)
    Tool: Bash (curl)
    Preconditions: Dev server running, .env configured
    Steps:
      1. Run `curl -s -X POST http://localhost:3000/api/generations -F 'prompt=seekor kucing astronot' -F 'aspectRatio=1:1' -F 'quality=2K' -F 'enhance=true'`
      2. Parse response with jq: `.id, .imagePath, .enhancedPrompt`
      3. Assert response status is 200
      4. Assert `.id` is a number
      5. Assert `.imagePath` starts with '/uploads/'
      6. Assert file exists at returned imagePath
    Expected Result: Generation completes, image saved locally, history record created
    Failure Indicators: 500 error, missing imagePath, file not on disk
    Evidence: .sisyphus/evidence/task-12-text-to-image-api.txt

  Scenario: Reject oversized reference image
    Tool: Bash (curl)
    Preconditions: Dev server running, 15MB test file created
    Steps:
      1. Create 15MB dummy file: `dd if=/dev/urandom of=/tmp/big.jpg bs=1M count=15`
      2. Run `curl -s -w '%{http_code}' -X POST http://localhost:3000/api/generations -F 'prompt=test' -F 'referenceImage=@/tmp/big.jpg'`
      3. Assert HTTP status is 400
      4. Assert error message mentions file size limit
    Expected Result: 400 Bad Request with message about 10MB limit
    Failure Indicators: 200 OK, 500 error, file accepted
    Evidence: .sisyphus/evidence/task-12-oversized-reject.txt
  ```

  **Commit**: YES (part of Commit #7)
  - Message: `feat: add api routes for enhance, generate, history, download`
  - Files: `src/app/api/generations/route.ts, src/app/api/generations/route.test.ts`
  - Pre-commit: `pnpm vitest run src/app/api/generations/route.test.ts`

- [x] 13. GET /api/history Route

  **What to do**:
  - Buat `src/app/api/history/route.ts`:
    - Method GET — query params: `?limit=20&offset=0`
    - Call `HistoryRepository.findAll({ limit, offset })`
    - Call `HistoryRepository.count()` untuk total
    - Return JSON `{ items: GenerationRecord[], total: number, limit: number, offset: number }`
    - Default limit 20, max limit 100
  - Buat `src/app/api/history/route.test.ts` (TDD):
    - RED: Test returns paginated list of generations
    - RED: Test default limit=20, offset=0
    - RED: Test custom limit and offset
    - RED: Test empty history returns empty array
    - GREEN: Implementasi

  **Must NOT do**:
  - Jangan tambahkan search/filter
  - Jangan tambahkan sort options (always DESC by createdAt)
  - Jangan return image data — hanya metadata + path

  **Recommended Agent Profile**:
  - **Category**: `coding`
    - Reason: Simple GET endpoint dengan pagination — straightforward
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Terlalu berat untuk satu GET endpoint

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 11, 12, 14)
  - **Blocks**: Task 21 (gallery/history grid)
  - **Blocked By**: Task 10 (history repository)

  **References**:

  **Pattern References**:
  - `src/repositories/history.ts:HistoryRepository.findAll()` — Data access (dari Task 10)
  - `src/repositories/history.ts:HistoryRepository.count()` — Total count (dari Task 10)
  - `src/types/generation.ts:GenerationRecord` — Response item type (dari Task 3)

  **External References**:
  - Next.js route handler searchParams: `https://nextjs.org/docs/app/building-your-application/routing/route-handlers#url-query-parameters`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/app/api/history/route.test.ts`
  - [ ] `pnpm vitest run src/app/api/history/route.test.ts` → PASS (4+ tests)

  **QA Scenarios:**

  ```
  Scenario: Retrieve history with pagination
    Tool: Bash (curl)
    Preconditions: Dev server running, at least 1 generation exists in history
    Steps:
      1. Run `curl -s http://localhost:3000/api/history?limit=10&offset=0`
      2. Parse with jq: `.items | length, .total, .limit, .offset`
      3. Assert status 200
      4. Assert `.items` is array
      5. Assert `.total` is number >= 0
      6. Assert `.limit` equals 10
    Expected Result: Paginated list with total count and pagination metadata
    Failure Indicators: 500 error, missing pagination fields, items not array
    Evidence: .sisyphus/evidence/task-13-history-list.txt

  Scenario: Empty history returns empty array
    Tool: Bash (curl)
    Preconditions: Dev server running, fresh database
    Steps:
      1. Run `curl -s http://localhost:3000/api/history`
      2. Assert `.items` is empty array `[]`
      3. Assert `.total` equals 0
    Expected Result: Empty items array with total 0
    Failure Indicators: 500 error, null instead of empty array
    Evidence: .sisyphus/evidence/task-13-empty-history.txt
  ```

  **Commit**: YES (part of Commit #7)
  - Message: `feat: add api routes for enhance, generate, history, download`
  - Files: `src/app/api/history/route.ts, src/app/api/history/route.test.ts`
  - Pre-commit: `pnpm vitest run src/app/api/history/route.test.ts`

- [x] 14. GET /api/history/[id]/download Route

  **What to do**:
  - Buat `src/app/api/history/[id]/download/route.ts`:
    - Method GET — path param `id`, query param `?format=png|jpeg|webp`
    - Flow:
      1. Parse `id` dari params, validasi sebagai integer
      2. Call `HistoryRepository.findById(id)` — 404 jika null
      3. Read original image dari filesystem via `StorageService.getImage(record.imagePath)`
      4. Jika `format` query param ada dan berbeda dari original:
         - Call `StorageService.convertFormat(buffer, format)` via sharp
      5. Set response headers: `Content-Type`, `Content-Disposition: attachment; filename="generation-{id}.{format}"`
      6. Return image buffer sebagai response
    - Error handling: 404 jika record/file not found, 400 jika format invalid
  - Buat `src/app/api/history/[id]/download/route.test.ts` (TDD):
    - RED: Test download original format
    - RED: Test download with format conversion (png → webp)
    - RED: Test 404 for non-existent ID
    - RED: Test 400 for invalid format parameter
    - GREEN: Implementasi

  **Must NOT do**:
  - Jangan simpan converted file ke disk — convert on-the-fly
  - Jangan cache converted results
  - Jangan delete original setelah convert

  **Recommended Agent Profile**:
  - **Category**: `coding`
    - Reason: File serving route dengan optional format conversion — well-defined task
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Satu download endpoint, tidak butuh arsitektur

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 11, 12, 13)
  - **Blocks**: Task 22 (download dialog UI)
  - **Blocked By**: Tasks 9 (storage service), 10 (history repository)

  **References**:

  **Pattern References**:
  - `src/services/storage.ts:LocalStorageService.getImage()` — Read file (dari Task 9)
  - `src/services/storage.ts:LocalStorageService.convertFormat()` — Sharp conversion (dari Task 9)
  - `src/repositories/history.ts:HistoryRepository.findById()` — Find record (dari Task 10)
  - `src/types/api.ts:OutputFormat` — Valid format enum (dari Task 3)

  **External References**:
  - Next.js dynamic route params: `https://nextjs.org/docs/app/building-your-application/routing/route-handlers#dynamic-route-segments`
  - sharp format conversion: `https://sharp.pixelplumbing.com/api-output`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/app/api/history/[id]/download/route.test.ts`
  - [ ] `pnpm vitest run src/app/api/history/\[id\]/download/route.test.ts` → PASS (4+ tests)

  **QA Scenarios:**

  ```
  Scenario: Download image in original format
    Tool: Bash (curl)
    Preconditions: Dev server running, at least 1 generation with saved image exists
    Steps:
      1. Get first history item ID: `curl -s http://localhost:3000/api/history | jq '.items[0].id'`
      2. Run `curl -s -L -o /tmp/test-download.png http://localhost:3000/api/history/{id}/download`
      3. Run `file /tmp/test-download.png`
      4. Assert output indicates valid image format
      5. Assert file size > 0
    Expected Result: Image downloaded successfully as valid image file
    Failure Indicators: 404/500 error, empty file, corrupt image
    Evidence: .sisyphus/evidence/task-14-download-original.txt

  Scenario: Download with format conversion (WebP)
    Tool: Bash (curl)
    Preconditions: Dev server running, generation with saved image exists
    Steps:
      1. Get first history item ID
      2. Run `curl -s -L -o /tmp/test-convert.webp 'http://localhost:3000/api/history/{id}/download?format=webp'`
      3. Run `file /tmp/test-convert.webp`
      4. Assert output contains 'WebP'
      5. Assert Content-Disposition header contains '.webp'
    Expected Result: Image converted to WebP format and downloaded
    Failure Indicators: Wrong format, conversion error, original format returned
    Evidence: .sisyphus/evidence/task-14-download-webp.txt

  Scenario: 404 for non-existent ID
    Tool: Bash (curl)
    Preconditions: Dev server running
    Steps:
      1. Run `curl -s -w '%{http_code}' http://localhost:3000/api/history/999999/download`
      2. Assert HTTP status is 404
    Expected Result: 404 Not Found
    Failure Indicators: 500 error, 200 with empty body
    Evidence: .sisyphus/evidence/task-14-not-found.txt
  ```

  **Commit**: YES (part of Commit #7)
  - Message: `feat: add api routes for enhance, generate, history, download`
  - Files: `src/app/api/history/[id]/download/route.ts, src/app/api/history/[id]/download/route.test.ts`
  - Pre-commit: `pnpm vitest run`

### Wave 4 — UI Components (After Wave 1b, parallel with Waves 2-3, 5 parallel tasks)

- [x] 15. Layout Shell + Navigation

  **What to do**:
  - Buat `src/components/layout/app-shell.tsx`:
    - Layout utama dengan sidebar kiri (atau top bar) dan main content area
    - Logo/nama app: "Web Image Generator" (atau nama custom)
    - Navigation minimal: tab/link "Generator" dan "Galeri"
    - Footer dengan versi app atau credit
    - Gunakan shadcn ScrollArea untuk main content
    - Full dark theme styling — background `bg-background`, text `text-foreground`
  - Buat `src/components/layout/header.tsx`:
    - App title di kiri
    - Tidak ada user menu (no auth)
  - Update `src/app/layout.tsx` — wrap children dengan AppShell
  - Update `src/app/page.tsx` — placeholder "Generator" page
  - Semua text dalam **Bahasa Indonesia**: "Generator Gambar", "Galeri", "Riwayat"
  - Tulis test: `src/components/layout/__tests__/app-shell.test.tsx` — verify renders navigation links

  **Must NOT do**:
  - Jangan buat light mode toggle
  - Jangan tambahkan user menu/auth UI
  - Jangan buat sidebar yang collapsible (v1 simpel)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Layout dan navigasi — domain visual/UI
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Layout shell yang clean dengan shadcn components
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Belum perlu routing architecture — hanya 2 tabs

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 16, 17, 18, 19)
  - **Blocks**: Tasks 20 (generator page), 21 (gallery page)
  - **Blocked By**: Task 5 (shadcn/ui setup)

  **References**:

  **Pattern References**:
  - `src/app/layout.tsx` — Root layout yang perlu di-wrap (dari Task 5)
  - `src/components/ui/*` — shadcn components tersedia (dari Task 5)
  - `src/app/globals.css` — Dark theme CSS variables (dari Task 5)

  **External References**:
  - shadcn/ui ScrollArea: `https://ui.shadcn.com/docs/components/scroll-area`
  - shadcn/ui Tabs: `https://ui.shadcn.com/docs/components/tabs`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/components/layout/__tests__/app-shell.test.tsx`
  - [ ] `pnpm vitest run src/components/layout/__tests__/app-shell.test.tsx` → PASS

  **QA Scenarios:**

  ```
  Scenario: Layout renders with navigation
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert element with text 'Generator Gambar' is visible
      3. Assert element with text 'Galeri' or 'Riwayat' is visible
      4. Assert page has dark background (computed background-color is dark)
      5. Take screenshot
    Expected Result: Layout renders with dark theme, navigation visible in Bahasa Indonesia
    Failure Indicators: Light theme, missing navigation, English text
    Evidence: .sisyphus/evidence/task-15-layout-shell.png

  Scenario: Navigation tabs work
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Click on 'Galeri' tab/link
      3. Assert gallery section is visible or URL changed
      4. Click on 'Generator Gambar' tab/link
      5. Assert generator section is visible
    Expected Result: Navigation switches between views
    Failure Indicators: Dead links, no visual change, console errors
    Evidence: .sisyphus/evidence/task-15-navigation.png
  ```

  **Commit**: YES (Commit #8)
  - Message: `feat: add ui components — layout, form, options, upload`
  - Files: `src/components/layout/app-shell.tsx, src/components/layout/header.tsx, src/components/layout/__tests__/app-shell.test.tsx`
  - Pre-commit: `pnpm typecheck`

- [x] 16. Prompt Input + Enhancement Toggle Component

  **What to do**:
  - Buat `src/components/generator/prompt-input.tsx`:
    - TextArea besar untuk prompt input (placeholder: "Deskripsikan gambar yang ingin Anda buat...")
    - Character counter: `{length}/2000`
    - Toggle switch "Perkaya Prompt" dengan label dan tooltip penjelasan:
      - Tooltip: "Gunakan AI untuk memperkaya prompt Anda agar menghasilkan gambar yang lebih detail"
    - Toggle default ON (checked)
    - Submit button: "Buat Gambar" — disabled saat prompt kosong atau loading
    - Loading state: button menunjukkan spinner + text "Membuat..."
    - Gunakan shadcn: Textarea, Switch/Toggle, Button, Tooltip, Label
  - Props interface:
    ```typescript
    interface PromptInputProps {
      onSubmit: (prompt: string, enhance: boolean) => void;
      isLoading: boolean;
      disabled?: boolean;
    }
    ```
  - Tulis test: `src/components/generator/__tests__/prompt-input.test.tsx`:
    - Test renders with placeholder text
    - Test character counter updates
    - Test submit button disabled when empty
    - Test toggle default ON
    - Test onSubmit called with correct values

  **Must NOT do**:
  - Jangan implement API call — hanya emit event via onSubmit prop
  - Jangan tambahkan prompt history/autocomplete
  - Jangan buat prompt editor (markdown/rich text)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Form component dengan visual feedback — UI domain
  - **Skills**: [`ui-designer`]
    - `ui-designer`: shadcn form component dengan proper states
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: Sudah cukup dengan ui-designer untuk form ini

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 15, 17, 18, 19)
  - **Blocks**: Task 20 (generator page integration)
  - **Blocked By**: Task 5 (shadcn/ui setup)

  **References**:

  **Pattern References**:
  - `src/components/ui/textarea.tsx` — shadcn Textarea (dari Task 5)
  - `src/components/ui/button.tsx` — shadcn Button (dari Task 5)
  - `src/components/ui/tooltip.tsx` — shadcn Tooltip (dari Task 5)

  **External References**:
  - shadcn/ui Textarea: `https://ui.shadcn.com/docs/components/textarea`
  - shadcn/ui Switch: `https://ui.shadcn.com/docs/components/switch`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/components/generator/__tests__/prompt-input.test.tsx`
  - [ ] `pnpm vitest run src/components/generator/__tests__/prompt-input.test.tsx` → PASS (5 tests)

  **QA Scenarios:**

  ```
  Scenario: Prompt input with enhancement toggle
    Tool: Playwright
    Preconditions: Dev server running, generator page loaded
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert textarea with placeholder 'Deskripsikan gambar yang ingin Anda buat...' is visible
      3. Type 'seekor kucing astronot' in textarea
      4. Assert character counter shows '21/2000'
      5. Assert 'Perkaya Prompt' toggle is checked by default
      6. Assert 'Buat Gambar' button is enabled (not disabled)
      7. Take screenshot
    Expected Result: Form renders with all elements in Bahasa Indonesia, toggle ON by default
    Failure Indicators: English text, toggle OFF by default, button disabled with text
    Evidence: .sisyphus/evidence/task-16-prompt-input.png

  Scenario: Submit button disabled when empty
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert 'Buat Gambar' button is disabled (textarea empty)
      3. Type 'test' in textarea
      4. Assert button becomes enabled
      5. Clear textarea
      6. Assert button becomes disabled again
    Expected Result: Button state correctly toggles with prompt content
    Failure Indicators: Button always enabled, button always disabled
    Evidence: .sisyphus/evidence/task-16-button-state.png
  ```

  **Commit**: YES (part of Commit #8)
  - Message: `feat: add ui components — layout, form, options, upload`
  - Files: `src/components/generator/prompt-input.tsx, src/components/generator/__tests__/prompt-input.test.tsx`
  - Pre-commit: `pnpm vitest run src/components/generator/__tests__/prompt-input.test.tsx`

- [x] 17. Generation Options Panel (Aspect Ratio, Quality, Format)

  **What to do**:
  - Buat `src/components/generator/options-panel.tsx`:
    - **Rasio Aspek**: Grid/row of selectable buttons untuk aspect ratios:
      - auto, 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9
      - Visual: small rectangle icons menunjukkan rasio secara visual
      - Default: 1:1
    - **Kualitas**: Select/ButtonGroup untuk 1K, 2K, 4K
      - Default: 2K
    - **Format Output**: Select untuk PNG, JPEG, WebP
      - Label: "Format Download"
      - Default: PNG
    - Semua label dalam Bahasa Indonesia: "Rasio Aspek", "Kualitas", "Format Download"
    - Gunakan shadcn: Select, ToggleGroup, Label, Badge
  - Props interface:
    ```typescript
    interface OptionsPanelProps {
      options: GenerationOptions;
      onChange: (options: GenerationOptions) => void;
    }
    interface GenerationOptions {
      aspectRatio: AspectRatio;
      quality: Quality;
      outputFormat: OutputFormat;
    }
    ```
  - Tulis test: `src/components/generator/__tests__/options-panel.test.tsx`:
    - Test default values render correctly
    - Test aspect ratio selection triggers onChange
    - Test quality selection triggers onChange
    - Test format selection triggers onChange

  **Must NOT do**:
  - Jangan tambahkan options yang tidak ada di API (style, CFG scale, steps, dll)
  - Jangan buat custom aspect ratio input
  - Jangan tambahkan preset combinations

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Options panel dengan visual aspect ratio buttons — UI domain
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Visual selector components dengan shadcn
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Komponen standalone, tidak butuh state architecture

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 15, 16, 18, 19)
  - **Blocks**: Task 20 (generator page integration)
  - **Blocked By**: Task 5 (shadcn/ui setup)

  **References**:

  **Pattern References**:
  - `src/types/api.ts:AspectRatio, Quality, OutputFormat` — Enum types (dari Task 3)
  - `src/components/ui/select.tsx` — shadcn Select (dari Task 5)

  **External References**:
  - shadcn/ui ToggleGroup: `https://ui.shadcn.com/docs/components/toggle-group`
  - shadcn/ui Select: `https://ui.shadcn.com/docs/components/select`

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/components/generator/__tests__/options-panel.test.tsx`
  - [ ] `pnpm vitest run src/components/generator/__tests__/options-panel.test.tsx` → PASS (4 tests)

  **QA Scenarios:**

  ```
  Scenario: Options panel with default values
    Tool: Playwright
    Preconditions: Dev server running, generator page loaded
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert 'Rasio Aspek' label is visible
      3. Assert '1:1' aspect ratio is selected by default
      4. Assert 'Kualitas' label is visible and '2K' is selected
      5. Assert 'Format Download' label is visible and 'PNG' is selected
      6. Take screenshot
    Expected Result: All option sections visible with correct defaults, labels in Indonesian
    Failure Indicators: Missing sections, wrong defaults, English labels
    Evidence: .sisyphus/evidence/task-17-options-panel.png

  Scenario: Change aspect ratio
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Click on '16:9' aspect ratio button
      3. Assert '16:9' is now selected (highlighted)
      4. Assert '1:1' is deselected
    Expected Result: Aspect ratio selection changes, visual feedback shown
    Failure Indicators: Multiple selections, no visual change, console errors
    Evidence: .sisyphus/evidence/task-17-aspect-ratio-change.png
  ```

  **Commit**: YES (part of Commit #8)
  - Message: `feat: add ui components — layout, form, options, upload`
  - Files: `src/components/generator/options-panel.tsx, src/components/generator/__tests__/options-panel.test.tsx`
  - Pre-commit: `pnpm vitest run src/components/generator/__tests__/options-panel.test.tsx`

- [x] 18. Reference Image Upload Component

  **What to do**:
  - Buat `src/components/generator/image-upload.tsx`:
    - Drag-and-drop zone untuk upload gambar referensi (image-to-image)
    - Label: "Gambar Referensi (Opsional)"
    - Subtitle: "Seret gambar ke sini atau klik untuk memilih"
    - Validasi client-side:
      - Format: hanya JPEG, PNG, WebP (accept attribute)
      - Ukuran: max 10MB per file
      - Jumlah: max 10 files (tapi v1 hanya gunakan 1 — UI menunjukkan single upload)
    - Preview: Tampilkan thumbnail gambar yang diupload
    - Tombol hapus: "Hapus" untuk remove uploaded image
    - Error messages dalam Bahasa Indonesia: "Format tidak didukung", "Ukuran file melebihi 10MB"
    - Gunakan shadcn: Card (sebagai dropzone container), Button, Badge
  - Props interface:
    ```typescript
    interface ImageUploadProps {
      onImageSelect: (file: File | null) => void;
      currentImage: File | null;
      disabled?: boolean;
    }
    ```
  - Tulis test: `src/components/generator/__tests__/image-upload.test.tsx`:
    - Test renders dropzone with correct text
    - Test file type validation (reject non-image)
    - Test file size validation (reject > 10MB)
    - Test preview renders after upload
    - Test remove button clears image

  **Must NOT do**:
  - Jangan implement multi-file upload UI (v1 single reference image)
  - Jangan implement crop/resize di client
  - Jangan auto-upload — hanya local preview, upload saat submit

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Drag-and-drop upload dengan preview — rich UI interaction
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Drag-drop zone dan preview component
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: ui-designer cukup untuk dropzone

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 15, 16, 17, 19)
  - **Blocks**: Task 20 (generator page integration)
  - **Blocked By**: Task 5 (shadcn/ui setup)

  **References**:

  **Pattern References**:
  - `src/components/ui/card.tsx` — shadcn Card sebagai dropzone container (dari Task 5)
  - `src/components/ui/button.tsx` — shadcn Button (dari Task 5)

  **External References**:
  - HTML5 File API: `https://developer.mozilla.org/en-US/docs/Web/API/File_API`
  - React drag and drop: native HTML5 DnD events (onDragOver, onDrop)

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/components/generator/__tests__/image-upload.test.tsx`
  - [ ] `pnpm vitest run src/components/generator/__tests__/image-upload.test.tsx` → PASS (5 tests)

  **QA Scenarios:**

  ```
  Scenario: Upload reference image with preview
    Tool: Playwright
    Preconditions: Dev server running, generator page loaded
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert dropzone with text 'Gambar Referensi (Opsional)' is visible
      3. Upload a small test PNG via file input
      4. Assert thumbnail preview appears
      5. Assert 'Hapus' button is visible
      6. Take screenshot
    Expected Result: Image uploaded, preview shown, remove button visible
    Failure Indicators: No preview, upload fails, missing remove button
    Evidence: .sisyphus/evidence/task-18-upload-preview.png

  Scenario: Reject invalid file type
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Try to upload a .txt file via file input (programmatic)
      3. Assert error message 'Format tidak didukung' appears
      4. Assert no preview shown
    Expected Result: Rejection with Indonesian error message, no preview
    Failure Indicators: File accepted, English error message, no error shown
    Evidence: .sisyphus/evidence/task-18-invalid-type.png
  ```

  **Commit**: YES (part of Commit #8)
  - Message: `feat: add ui components — layout, form, options, upload`
  - Files: `src/components/generator/image-upload.tsx, src/components/generator/__tests__/image-upload.test.tsx`
  - Pre-commit: `pnpm vitest run src/components/generator/__tests__/image-upload.test.tsx`

- [x] 19. Prompt Templates/Helper Panel

  **What to do**:
  - Buat `src/components/generator/prompt-templates.tsx`:
    - Panel/section dengan judul "Template Prompt"
    - Grid of template cards, setiap card:
      - Judul template (Bahasa Indonesia)
      - Preview text singkat
      - Tombol "Gunakan" yang insert template ke prompt input
    - Template data (hardcoded array):
      ```typescript
      const TEMPLATES = [
        { title: 'Pemandangan Alam', prompt: 'Pemandangan gunung yang megah saat matahari terbenam, dengan danau tenang di depan, langit berwarna oranye dan ungu, fotorealistik, kualitas tinggi' },
        { title: 'Potret Artistik', prompt: 'Potret close-up wajah seseorang dengan pencahayaan dramatis, gaya lukisan minyak Renaissance, detail halus, latar belakang gelap' },
        { title: 'Seni Digital', prompt: 'Kota futuristik di malam hari dengan lampu neon berwarna-warni, gaya cyberpunk, hujan ringan, refleksi di jalan basah' },
        { title: 'Ilustrasi Kartun', prompt: 'Seekor kucing lucu bermain dengan bola benang, gaya ilustrasi kartun, warna pastel cerah, latar belakang sederhana' },
        { title: 'Fotografi Makanan', prompt: 'Hidangan masakan Indonesia nasi goreng di atas piring keramik, pencahayaan studio profesional, garnish segar, angle 45 derajat' },
        { title: 'Arsitektur', prompt: 'Rumah modern minimalis dengan dinding kaca besar, dikelilingi taman tropis, siang hari cerah, gaya arsitektur kontemporer' },
      ];
      ```
    - Gunakan shadcn: Card, Button, Badge, ScrollArea
  - Props:
    ```typescript
    interface PromptTemplatesProps {
      onSelect: (prompt: string) => void;
    }
    ```
  - Tulis test: `src/components/generator/__tests__/prompt-templates.test.tsx`:
    - Test renders all templates
    - Test click "Gunakan" calls onSelect with correct prompt
    - Test template text in Bahasa Indonesia

  **Must NOT do**:
  - Jangan buat template management (add/edit/delete)
  - Jangan load templates dari database
  - Jangan tambahkan template categories/search

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Grid layout template cards — UI domain
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Card grid layout dengan proper styling
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Static list, tidak butuh state management

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 15, 16, 17, 18)
  - **Blocks**: Task 20 (generator page integration)
  - **Blocked By**: Task 5 (shadcn/ui setup)

  **References**:

  **Pattern References**:
  - `src/components/ui/card.tsx` — shadcn Card (dari Task 5)
  - `src/components/ui/scroll-area.tsx` — shadcn ScrollArea (dari Task 5)

  **Acceptance Criteria**:

  **TDD:**
  - [ ] Test file created: `src/components/generator/__tests__/prompt-templates.test.tsx`
  - [ ] `pnpm vitest run src/components/generator/__tests__/prompt-templates.test.tsx` → PASS (3 tests)

  **QA Scenarios:**

  ```
  Scenario: Template grid renders with Indonesian text
    Tool: Playwright
    Preconditions: Dev server running, generator page loaded
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Assert heading 'Template Prompt' is visible
      3. Assert at least 6 template cards visible
      4. Assert first card contains text 'Pemandangan Alam'
      5. Assert card has 'Gunakan' button
      6. Take screenshot
    Expected Result: Template grid with 6+ cards, all text in Bahasa Indonesia
    Failure Indicators: Missing templates, English text, no cards rendered
    Evidence: .sisyphus/evidence/task-19-templates-grid.png

  Scenario: Click template inserts prompt
    Tool: Playwright
    Preconditions: Dev server running, generator page loaded
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Click 'Gunakan' button on 'Pemandangan Alam' card
      3. Assert prompt textarea now contains the template text
      4. Assert textarea value includes 'gunung yang megah'
    Expected Result: Template text fills the prompt input
    Failure Indicators: Textarea empty, wrong template inserted, append instead of replace
    Evidence: .sisyphus/evidence/task-19-template-insert.png
  ```

  **Commit**: YES (part of Commit #8)
  - Message: `feat: add ui components — layout, form, options, upload`
  - Files: `src/components/generator/prompt-templates.tsx, src/components/generator/__tests__/prompt-templates.test.tsx`
  - Pre-commit: `pnpm vitest run src/components/generator/__tests__/prompt-templates.test.tsx`

### Wave 5 — UI Integration (After Waves 3-4, 4 parallel tasks)

- [x] 20. Generator Page — Integrate Form + API Calls

  **What to do**:
  - Buat `src/app/page.tsx` sebagai halaman utama generator:
    - Import dan compose semua komponen: `PromptInput`, `OptionsPanel`, `ImageUpload`, `PromptTemplates`
    - State management dengan `useState` untuk:
      - `prompt` (string) — teks prompt dari user
      - `enhancedPrompt` (string | null) — hasil enhancement
      - `isEnhancing` (boolean) — loading state enhancement
      - `isGenerating` (boolean) — loading state generation
      - `generationResult` (GenerationRecord | null) — hasil terakhir
      - `options` (GenerationOptions) — aspect ratio, size, format
      - `referenceImages` (File[]) — uploaded reference images
      - `useEnhancement` (boolean, default: true) — toggle enhancement
    - Flow utama:
      1. User ketik prompt (atau pilih template)
      2. User atur opsi (opsional)
      3. User upload reference images (opsional, untuk img2img)
      4. User klik 'Buat Gambar'
      5. IF `useEnhancement` → POST `/api/prompt/enhance` dulu → tampilkan enhanced prompt
      6. POST `/api/generations` dengan prompt (enhanced atau raw) + options + reference images
      7. Tampilkan loading state (skeleton/spinner) selama proses
      8. Tampilkan hasil gambar di bawah form
      9. Tampilkan `revised_prompt` dari API jika ada
    - Hasil ditampilkan dalam card besar di bawah form:
      - Gambar full-width (atau max 768px)
      - Tombol 'Unduh' (buka download dialog)
      - Tombol 'Buat Lagi' (reset form tapi keep prompt)
      - Info: waktu generasi, model, ukuran
    - Error handling:
      - Tampilkan toast/alert jika API gagal
      - Jika enhancement gagal, fallback ke raw prompt (notify user)
      - Jika generation gagal, tampilkan pesan error yang jelas
    - API call menggunakan `fetch` biasa (no SWR/React Query — keep simple)
  - Buat `src/app/page.test.tsx`:
    - Mock `fetch` global
    - Test: render semua komponen (prompt input, options panel, template, upload)
    - Test: submit flow — mock enhancement API + generation API → verify result displayed
    - Test: enhancement toggle OFF → skip enhancement API call
    - Test: enhancement failure → fallback ke raw prompt + warning toast
    - Test: generation failure → error message displayed
    - Test: loading states shown during API calls
    - Test: 'Buat Lagi' button resets result but keeps prompt

  **Must NOT do**:
  - Jangan gunakan state management library (no Zustand/Redux)
  - Jangan implementasi polling/SSE — request/response sederhana
  - Jangan cache hasil generasi di client (history di server)
  - Jangan buat multi-step wizard — single page form

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Ini task integrasi paling kompleks — menggabungkan 4+ komponen dengan API flow multi-step
  - **Skills**: [`ui-designer`, `frontend-architect`]
    - `ui-designer`: Compose layout komponen-komponen yang sudah ada
    - `frontend-architect`: State management dan data flow antar komponen
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Semua API routes sudah dibuat di Wave 3

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Tasks 21, 22, 23)
  - **Blocks**: Task 23 (error/loading states), Task 24 (E2E tests)
  - **Blocked By**: Tasks 11-14 (API routes), Tasks 15-19 (UI components)

  **References**:

  **Pattern References**:
  - `src/components/generator/prompt-input.tsx` — Prompt input component (dari Task 16)
  - `src/components/generator/options-panel.tsx` — Options panel component (dari Task 17)
  - `src/components/generator/image-upload.tsx` — Image upload component (dari Task 18)
  - `src/components/generator/prompt-templates.tsx` — Prompt templates component (dari Task 19)
  - `src/components/layout/app-shell.tsx` — Layout shell (dari Task 15)

  **API/Type References**:
  - `src/types/generation.ts` — `GenerationRequest`, `GenerationResponse`, `GenerationOptions`, `GenerationRecord` (dari Task 3)
  - `src/app/api/prompt/enhance/route.ts` — POST endpoint for prompt enhancement (dari Task 11)
  - `src/app/api/generations/route.ts` — POST endpoint for image generation (dari Task 12)

  **Test References**:
  - `src/components/generator/__tests__/prompt-input.test.tsx` — Component test pattern (dari Task 16)
  - `src/app/api/generations/route.test.ts` — API mock pattern (dari Task 12)

  **WHY Each Reference Matters**:
  - Komponen di Wave 4 sudah memiliki props interface yang harus diikuti
  - Type definitions di Task 3 mendefinisikan kontrak data
  - API routes di Wave 3 mendefinisikan request/response format
  - Test pattern dari komponen sebelumnya menunjukkan cara mock fetch

  **Acceptance Criteria**:

  - [ ] `src/app/page.tsx` menggunakan semua 4 komponen generator
  - [ ] `pnpm vitest run src/app/page.test.tsx` → PASS (7+ tests, 0 failures)
  - [ ] Enhancement flow: prompt → enhance API → enhanced prompt displayed → generation API
  - [ ] Fallback: jika enhancement gagal, generation tetap jalan dengan raw prompt
  - [ ] Hasil gambar ditampilkan setelah generation selesai
  - [ ] Loading state tampil selama API calls

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Happy path — Text-to-Image generation with enhancement
    Tool: Playwright
    Preconditions: Dev server running, database migrated, ARK_API_KEY set
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Type 'kucing bermain di taman' in prompt textarea `textarea[name="prompt"]`
      3. Verify enhancement toggle is ON (checked state on `[data-testid="enhance-toggle"]`)
      4. Select aspect ratio '16:9' from `[data-testid="aspect-ratio"]`
      5. Click 'Buat Gambar' button `button:has-text("Buat Gambar")`
      6. Assert loading spinner appears `[data-testid="generating-spinner"]`
      7. Wait for result (timeout: 60s) — `[data-testid="generation-result"]`
      8. Assert image `img[data-testid="generated-image"]` has valid `src` attribute
      9. Assert 'Unduh' button visible `button:has-text("Unduh")`
      10. Assert 'Buat Lagi' button visible `button:has-text("Buat Lagi")`
    Expected Result: Image displayed below form, download and regenerate buttons visible
    Failure Indicators: Spinner stuck, no image, error message, blank result area
    Evidence: .sisyphus/evidence/task-20-happy-path-t2i.png

  Scenario: Enhancement failure fallback
    Tool: Playwright
    Preconditions: Dev server running, enhancement API returns 500 (mock or invalid model)
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Type 'test prompt fallback' in prompt textarea
      3. Ensure enhancement toggle is ON
      4. Click 'Buat Gambar'
      5. Assert warning toast/alert appears indicating enhancement failed
      6. Wait for generation result (should proceed with raw prompt)
      7. Assert image is still generated successfully
    Expected Result: Enhancement fails gracefully, generation proceeds with raw prompt, user notified
    Failure Indicators: Full failure (no image), no warning shown, enhancement error blocks generation
    Evidence: .sisyphus/evidence/task-20-enhancement-fallback.png

  Scenario: Generation failure — error displayed
    Tool: Playwright
    Preconditions: Dev server running, generation API returns error
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Type 'test prompt' in prompt textarea
      3. Toggle enhancement OFF `[data-testid="enhance-toggle"]`
      4. Click 'Buat Gambar'
      5. Wait for error state
      6. Assert error message visible `[data-testid="generation-error"]`
      7. Assert no image rendered
    Expected Result: Clear error message in Bahasa Indonesia, no broken UI
    Failure Indicators: Unhandled exception, blank page, English error message
    Evidence: .sisyphus/evidence/task-20-generation-error.png
  ```

  **Commit**: YES (Commit #9)
  - Message: `feat: integrate generator page with api calls`
  - Files: `src/app/page.tsx, src/app/page.test.tsx`
  - Pre-commit: `pnpm vitest run src/app/page.test.tsx`

- [x] 21. Gallery / History Grid Page

  **What to do**:
  - Buat `src/app/galeri/page.tsx` — halaman galeri/riwayat:
    - Fetch history dari `GET /api/history?page=1&limit=20`
    - Grid layout responsive: 1 kolom (mobile) → 2 kolom (sm) → 3 kolom (md) → 4 kolom (lg)
    - Setiap card menampilkan:
      - Thumbnail gambar (dari URL lokal)
      - Prompt text (truncated max 2 baris)
      - Waktu generasi (relative: '5 menit lalu', '2 jam lalu')
      - Badge aspect ratio dan ukuran
      - Badge 'Enhanced' jika prompt enhancement digunakan
    - Click pada card → expand/modal dengan:
      - Gambar full-size
      - Full prompt text
      - Enhanced prompt (jika ada)
      - Revised prompt dari API (jika ada)
      - Detail: model, aspect ratio, size, format, timestamp
      - Tombol 'Unduh' → buka download dialog (Task 22)
    - Pagination: 'Muat Lebih Banyak' button (bukan infinite scroll — keep simple v1)
    - Empty state: ilustrasi/icon + teks 'Belum ada gambar yang dibuat. Mulai buat di Generator!'
    - Loading state: skeleton grid (4-8 skeleton cards)
    - Text semua dalam **Bahasa Indonesia**
  - Buat `src/app/galeri/page.test.tsx`:
    - Mock `fetch` untuk `/api/history`
    - Test: render grid with mocked history data
    - Test: empty state when no history
    - Test: loading skeleton shown initially
    - Test: 'Muat Lebih Banyak' fetches next page
    - Test: card click opens detail modal/expand

  **Must NOT do**:
  - Jangan implementasi infinite scroll
  - Jangan buat delete/edit functionality (v1 append-only)
  - Jangan implementasi search/filter (v1 simpel)
  - Jangan gunakan SWR/React Query — fetch biasa

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Grid layout responsive dengan card design — domain visual/UI
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Responsive grid layout dan card component design
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Simple page, tidak perlu state management kompleks

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Tasks 20, 22, 23)
  - **Blocks**: Task 22 (download dialog needs gallery context), Task 24 (E2E tests)
  - **Blocked By**: Task 13 (GET /api/history), Task 15 (layout shell)

  **References**:

  **Pattern References**:
  - `src/components/layout/app-shell.tsx` — Layout wrapper (dari Task 15)
  - `src/components/ui/card.tsx` — shadcn Card component (dari Task 5)
  - `src/components/ui/skeleton.tsx` — shadcn Skeleton component (dari Task 5)
  - `src/components/ui/badge.tsx` — shadcn Badge component (dari Task 5)
  - `src/components/ui/dialog.tsx` — shadcn Dialog component (dari Task 5)

  **API/Type References**:
  - `src/types/generation.ts` — `GenerationRecord`, `PaginatedResponse` (dari Task 3)
  - `src/app/api/history/route.ts` — GET endpoint response format (dari Task 13)

  **WHY Each Reference Matters**:
  - History API response shape menentukan data mapping ke card
  - shadcn Card/Dialog/Badge menjaga konsistensi visual
  - Type definitions memastikan type-safe rendering

  **Acceptance Criteria**:

  - [ ] `src/app/galeri/page.tsx` menampilkan grid responsive dari history
  - [ ] `pnpm vitest run src/app/galeri/page.test.tsx` → PASS (5+ tests, 0 failures)
  - [ ] Grid layout responsive 1-4 kolom sesuai breakpoint
  - [ ] Empty state tampil jika tidak ada history
  - [ ] Card click membuka detail modal dengan info lengkap
  - [ ] Pagination 'Muat Lebih Banyak' berfungsi

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Happy path — Gallery with history items
    Tool: Playwright
    Preconditions: Dev server running, database has 5+ generation records from previous tasks
    Steps:
      1. Navigate to `http://localhost:3000/galeri`
      2. Assert grid container `[data-testid="history-grid"]` is visible
      3. Assert at least 1 card `[data-testid="history-card"]` exists
      4. Assert each card shows: image thumbnail `img`, prompt text, time badge
      5. Click first card
      6. Assert detail modal/expand `[data-testid="history-detail"]` opens
      7. Assert full prompt text visible in detail
      8. Assert 'Unduh' button in detail `button:has-text("Unduh")`
      9. Take screenshot of gallery grid view
    Expected Result: Responsive grid shows history cards, detail modal shows full info
    Failure Indicators: Empty grid with data, broken images, missing text, modal doesn't open
    Evidence: .sisyphus/evidence/task-21-gallery-grid.png

  Scenario: Empty state — no history
    Tool: Playwright
    Preconditions: Dev server running, database empty (fresh)
    Steps:
      1. Navigate to `http://localhost:3000/galeri`
      2. Assert empty state `[data-testid="empty-state"]` is visible
      3. Assert text contains 'Belum ada gambar'
      4. Assert no grid cards exist
    Expected Result: Empty state illustration and message shown, no broken layout
    Failure Indicators: Blank page, error message, grid with zero cards but no empty state
    Evidence: .sisyphus/evidence/task-21-empty-state.png

  Scenario: Loading state — skeleton cards
    Tool: Playwright
    Preconditions: Dev server running, API response delayed (or intercept + delay)
    Steps:
      1. Intercept `GET /api/history*` and delay response by 3s
      2. Navigate to `http://localhost:3000/galeri`
      3. Assert skeleton cards `[data-testid="skeleton-card"]` are visible
      4. Wait for actual cards to replace skeletons
      5. Assert skeletons gone, real cards present
    Expected Result: Skeleton grid shown during loading, replaced by real cards
    Failure Indicators: No skeleton, flash of empty state, layout jump
    Evidence: .sisyphus/evidence/task-21-loading-skeleton.png
  ```

  **Commit**: YES (Commit #10)
  - Message: `feat: add gallery history grid page`
  - Files: `src/app/galeri/page.tsx, src/app/galeri/page.test.tsx`
  - Pre-commit: `pnpm vitest run src/app/galeri/page.test.tsx`

- [x] 22. Download Dialog — Format Selector + Download Action

  **What to do**:
  - Buat `src/components/download/download-dialog.tsx`:
    - shadcn Dialog yang menampilkan:
      - Preview gambar (thumbnail)
      - Radio group format: PNG, JPEG, WebP (default: format asli)
      - Label di Bahasa Indonesia: 'Format Unduhan', 'Pilih format file'
      - Info size estimasi (opsional — jika bisa dihitung)
      - Tombol 'Unduh' yang trigger download
    - Props interface:
      - `open: boolean` — dialog state
      - `onOpenChange: (open: boolean) => void`
      - `historyId: string` — ID record untuk download
      - `originalFormat: string` — format asli gambar
      - `imageUrl: string` — preview image URL
    - Download flow:
      1. User pilih format
      2. Klik 'Unduh'
      3. Fetch `GET /api/history/{id}/download?format={format}`
      4. Trigger browser download (create blob URL → click hidden anchor)
      5. Tampilkan loading pada tombol selama download
    - Error handling: toast jika download gagal
  - Buat `src/components/download/__tests__/download-dialog.test.tsx`:
    - Test: render dialog with preview image
    - Test: format radio group — 3 options (PNG, JPEG, WebP)
    - Test: default selection matches `originalFormat` prop
    - Test: click 'Unduh' triggers fetch to correct endpoint with format query
    - Test: download error shows toast message

  **Must NOT do**:
  - Jangan implementasi batch download
  - Jangan buat quality slider (v1 fixed quality)
  - Jangan resize/crop — format conversion only

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Dialog UI component dengan form elements
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Dialog design dengan shadcn RadioGroup dan Button
  - **Skills Evaluated but Omitted**:
    - `backend-architect`: Download API sudah dibuat di Task 14

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Tasks 20, 21, 23)
  - **Blocks**: Task 24 (E2E tests)
  - **Blocked By**: Task 14 (download API route), Task 21 (gallery page context)

  **References**:

  **Pattern References**:
  - `src/components/ui/dialog.tsx` — shadcn Dialog component (dari Task 5)
  - `src/components/ui/radio-group.tsx` — shadcn RadioGroup component (dari Task 5)
  - `src/components/generator/options-panel.tsx` — Radio group usage pattern (dari Task 17)

  **API/Type References**:
  - `src/types/generation.ts` — `OutputFormat` type (dari Task 3)
  - `src/app/api/history/[id]/download/route.ts` — GET endpoint (dari Task 14)

  **WHY Each Reference Matters**:
  - Download API menentukan query parameter format yang valid
  - Options panel menunjukkan pattern penggunaan RadioGroup di project ini
  - OutputFormat type menjaga konsistensi format options

  **Acceptance Criteria**:

  - [ ] `src/components/download/download-dialog.tsx` menampilkan format selector
  - [ ] `pnpm vitest run src/components/download/__tests__/download-dialog.test.tsx` → PASS (5+ tests, 0 failures)
  - [ ] 3 format options: PNG, JPEG, WebP
  - [ ] Default selection = originalFormat prop
  - [ ] Download triggers fetch ke `/api/history/{id}/download?format={format}`
  - [ ] Browser download terpicu setelah fetch berhasil

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Happy path — Download in different format
    Tool: Playwright
    Preconditions: Dev server running, at least 1 generated image in history
    Steps:
      1. Navigate to `http://localhost:3000/galeri`
      2. Click first history card to open detail
      3. Click 'Unduh' button to open download dialog
      4. Assert dialog `[data-testid="download-dialog"]` is visible
      5. Assert 3 format radio options visible: PNG, JPEG, WebP
      6. Select 'WebP' radio option `input[value="webp"]`
      7. Click 'Unduh' button in dialog `[data-testid="download-button"]`
      8. Wait for download to complete (check download event or file)
      9. Assert downloaded file has `.webp` extension
    Expected Result: File downloaded in WebP format
    Failure Indicators: Download fails, wrong format, dialog doesn't close after download
    Evidence: .sisyphus/evidence/task-22-download-webp.png

  Scenario: Download dialog — default format matches original
    Tool: Playwright
    Preconditions: Dev server running, image generated as PNG in history
    Steps:
      1. Navigate to gallery, open detail of PNG image
      2. Click 'Unduh' to open download dialog
      3. Assert PNG radio option is pre-selected `input[value="png"]:checked`
    Expected Result: Default format selection matches original image format
    Failure Indicators: Wrong format selected, no default selected
    Evidence: .sisyphus/evidence/task-22-default-format.png

  Scenario: Download failure — error toast
    Tool: Playwright
    Preconditions: Dev server running, download API returns 500 (mock)
    Steps:
      1. Open download dialog for any image
      2. Click 'Unduh'
      3. Assert error toast/alert appears with Indonesian text
      4. Assert dialog remains open (not dismissed on error)
    Expected Result: Error message shown, dialog stays open for retry
    Failure Indicators: Silent failure, dialog closes, unhandled error
    Evidence: .sisyphus/evidence/task-22-download-error.png
  ```

  **Commit**: YES (Commit #11)
  - Message: `feat: add download dialog with format selection`
  - Files: `src/components/download/download-dialog.tsx, src/components/download/__tests__/download-dialog.test.tsx`
  - Pre-commit: `pnpm vitest run src/components/download/__tests__/download-dialog.test.tsx`

- [x] 23. Error States + Loading States + Empty States

  **What to do**:
  - Buat `src/components/ui/states/loading-spinner.tsx`:
    - Reusable loading spinner component
    - Props: `size` ('sm' | 'md' | 'lg'), `text` (optional label)
    - Animated spinner (CSS animation, no library)
    - Text di Bahasa Indonesia: 'Memuat...', 'Membuat gambar...', 'Meningkatkan prompt...'
  - Buat `src/components/ui/states/error-state.tsx`:
    - Reusable error display component
    - Props: `message: string`, `onRetry?: () => void`
    - Icon error (shadcn lucide icon)
    - Tombol 'Coba Lagi' jika `onRetry` provided
    - Text: 'Terjadi Kesalahan', message prop
  - Buat `src/components/ui/states/empty-state.tsx`:
    - Reusable empty state component
    - Props: `icon?: ReactNode`, `title: string`, `description?: string`, `action?: { label: string, href: string }`
    - Centered layout dengan icon, title, description
    - Optional CTA button (link ke halaman lain)
  - Buat `src/components/ui/states/generation-skeleton.tsx`:
    - Skeleton layout khusus untuk hasil generation
    - Shadcn Skeleton components membentuk image + text placeholder
    - Ukuran sesuai layout generator page
  - Buat `src/components/ui/states/__tests__/states.test.tsx`:
    - Test: LoadingSpinner renders with different sizes
    - Test: LoadingSpinner shows custom text
    - Test: ErrorState renders message and retry button
    - Test: ErrorState retry button calls onRetry callback
    - Test: EmptyState renders title and description
    - Test: EmptyState renders CTA action link
    - Test: GenerationSkeleton renders skeleton elements
  - Integrasikan ke halaman yang sudah ada:
    - `src/app/page.tsx` — gunakan GenerationSkeleton saat generating, ErrorState saat gagal
    - `src/app/galeri/page.tsx` — gunakan EmptyState saat kosong, LoadingSpinner saat loading

  **Must NOT do**:
  - Jangan buat animasi kompleks (keep CSS simple)
  - Jangan gunakan external animation library (no framer-motion)
  - Jangan buat state management global untuk error state

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI state components — presentational, design-focused
  - **Skills**: [`ui-designer`]
    - `ui-designer`: Clean state components dengan shadcn styling
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: Simple presentational components, no state logic

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Tasks 20, 21, 22)
  - **Blocks**: Task 24 (E2E tests)
  - **Blocked By**: Task 20 (generator page), Task 21 (gallery page) — integration point

  **References**:

  **Pattern References**:
  - `src/components/ui/skeleton.tsx` — shadcn Skeleton base component (dari Task 5)
  - `src/app/page.tsx` — Generator page untuk integrasi loading/error states (dari Task 20)
  - `src/app/galeri/page.tsx` — Gallery page untuk integrasi empty/loading states (dari Task 21)

  **External References**:
  - lucide-react icons: `AlertCircle`, `ImageOff`, `Loader2` — shadcn sudah include lucide

  **WHY Each Reference Matters**:
  - Generator dan gallery pages perlu state components ini untuk UX yang complete
  - Shadcn Skeleton component menjadi base untuk custom skeleton layouts
  - Lucide icons menjaga konsistensi icon style

  **Acceptance Criteria**:

  - [ ] 4 state components dibuat: LoadingSpinner, ErrorState, EmptyState, GenerationSkeleton
  - [ ] `pnpm vitest run src/components/ui/states/__tests__/states.test.tsx` → PASS (7+ tests, 0 failures)
  - [ ] Semua text dalam Bahasa Indonesia
  - [ ] LoadingSpinner mendukung 3 sizes (sm, md, lg)
  - [ ] ErrorState menampilkan retry button jika onRetry provided
  - [ ] Komponen terintegrasi di `page.tsx` dan `galeri/page.tsx`

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Loading state on generator page during generation
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Type 'test prompt' in prompt textarea
      3. Intercept `POST /api/generations` and delay response by 5s
      4. Click 'Buat Gambar'
      5. Assert generation skeleton `[data-testid="generation-skeleton"]` is visible
      6. Assert text 'Membuat gambar...' visible
      7. Wait for response
      8. Assert skeleton replaced by actual result
    Expected Result: Skeleton loading state shown during generation, replaced by result
    Failure Indicators: No loading indicator, blank area during generation, skeleton persists
    Evidence: .sisyphus/evidence/task-23-loading-generation.png

  Scenario: Error state with retry on generator page
    Tool: Playwright
    Preconditions: Dev server running, generation API returns 500
    Steps:
      1. Navigate to `http://localhost:3000`
      2. Type 'test prompt' and click 'Buat Gambar'
      3. Wait for error state `[data-testid="error-state"]`
      4. Assert text 'Terjadi Kesalahan' visible
      5. Assert 'Coba Lagi' button visible
      6. Mock API to return success
      7. Click 'Coba Lagi'
      8. Assert generation proceeds (loading state appears)
    Expected Result: Error state with retry button, clicking retry re-attempts generation
    Failure Indicators: No error state, no retry button, retry doesn't work
    Evidence: .sisyphus/evidence/task-23-error-retry.png

  Scenario: Empty state on gallery page
    Tool: Playwright
    Preconditions: Dev server running, empty database
    Steps:
      1. Navigate to `http://localhost:3000/galeri`
      2. Assert empty state component `[data-testid="empty-state"]` visible
      3. Assert text 'Belum ada gambar' visible
      4. Assert CTA link 'Mulai buat di Generator' visible
      5. Click CTA link
      6. Assert navigated to `http://localhost:3000`
    Expected Result: Empty state with Indonesian text and working CTA link
    Failure Indicators: No empty state, English text, broken CTA link
    Evidence: .sisyphus/evidence/task-23-empty-gallery.png
  ```

  **Commit**: YES (Commit #12)
  - Message: `feat: add loading, error, empty state components + integrate`
  - Files: `src/components/ui/states/loading-spinner.tsx, src/components/ui/states/error-state.tsx, src/components/ui/states/empty-state.tsx, src/components/ui/states/generation-skeleton.tsx, src/components/ui/states/__tests__/states.test.tsx`
  - Pre-commit: `pnpm vitest run src/components/ui/states/__tests__/states.test.tsx`

### Wave 6 — Verification + Build (After Wave 5, 2 sequential tasks)

- [x] 24. E2E Browser Tests with Playwright

  **What to do**:
  - Install Playwright: `pnpm add -D @playwright/test` + `pnpm exec playwright install chromium`
  - Buat `playwright.config.ts`:
    - `baseURL: 'http://localhost:3000'`
    - Browser: chromium only (keep CI fast)
    - Timeout: 60s per test (generation bisa lambat)
    - Retries: 1 (untuk flaky network)
    - Reporter: html
    - `webServer`: gunakan `pnpm dev` jika belum running
  - Buat `e2e/generator.spec.ts` — Full generation flow:
    - Test: halaman generator loads dengan semua komponen
    - Test: prompt input → enhancement → generation → result displayed
    - Test: prompt input tanpa enhancement → generation → result displayed
    - Test: pilih template → prompt terisi → generation
    - Test: upload reference image → img2img generation (jika API support)
    - Test: ubah aspect ratio + size → generation → verify
  - Buat `e2e/gallery.spec.ts` — Gallery flow:
    - Test: gallery loads dengan history items (setelah generation)
    - Test: click card → detail modal opens
    - Test: pagination 'Muat Lebih Banyak' (jika >20 items)
  - Buat `e2e/download.spec.ts` — Download flow:
    - Test: open download dialog dari gallery detail
    - Test: select format → download → file received
    - Test: download dalam 3 format berbeda (PNG, JPEG, WebP)
  - Buat `e2e/full-flow.spec.ts` — End-to-end integration:
    - Test: generate gambar → navigate to gallery → find generated image → download
    - Test ini menguji alur lengkap dari awal sampai akhir
  - Update `package.json` scripts:
    - `"test:e2e": "playwright test"`
    - `"test:e2e:ui": "playwright test --ui"`

  **Must NOT do**:
  - Jangan test di multiple browsers (chromium only v1)
  - Jangan buat visual regression tests
  - Jangan mock API di E2E tests — test against real server (integration test)
  - Jangan test edge cases yang sudah di-cover unit tests

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: E2E test setup + comprehensive test suite — requires careful orchestration
  - **Skills**: [`playwright`]
    - `playwright`: Browser automation expert — Playwright config, selectors, assertions
  - **Skills Evaluated but Omitted**:
    - `ui-designer`: Tests, bukan UI design

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after Wave 5)
  - **Blocks**: Task 25 (final build verification)
  - **Blocked By**: Tasks 20-23 (semua UI harus selesai)

  **References**:

  **Pattern References**:
  - `src/app/page.tsx` — Generator page selectors and data-testid attributes (dari Task 20)
  - `src/app/galeri/page.tsx` — Gallery page selectors (dari Task 21)
  - `src/components/download/download-dialog.tsx` — Download dialog selectors (dari Task 22)
  - `src/components/ui/states/*` — State component selectors (dari Task 23)

  **API/Type References**:
  - `src/app/api/*/route.ts` — All API routes for request verification (dari Tasks 11-14)

  **External References**:
  - Playwright docs: `https://playwright.dev/docs/writing-tests` — Test authoring best practices

  **WHY Each Reference Matters**:
  - Semua `data-testid` attribute di komponen menentukan selector E2E
  - API routes menentukan request/response yang di-assert
  - Playwright docs untuk config dan best practices

  **Acceptance Criteria**:

  - [ ] `playwright.config.ts` created with chromium-only config
  - [ ] 4 E2E spec files: `generator.spec.ts`, `gallery.spec.ts`, `download.spec.ts`, `full-flow.spec.ts`
  - [ ] `pnpm test:e2e` → PASS (all specs)
  - [ ] Full flow test (generate → gallery → download) passes
  - [ ] All evidence screenshots saved

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: E2E full flow — generate, view in gallery, download
    Tool: Bash
    Preconditions: Dev server running on port 3000, database clean
    Steps:
      1. Run `pnpm test:e2e -- e2e/full-flow.spec.ts`
      2. Assert exit code 0
      3. Assert output contains 'passed'
      4. Assert no 'failed' in output
      5. Check `playwright-report/index.html` exists
    Expected Result: Full flow E2E test passes — generation, gallery view, download all work
    Failure Indicators: Non-zero exit code, test failures, timeout errors
    Evidence: .sisyphus/evidence/task-24-e2e-full-flow.txt (terminal output)

  Scenario: E2E all specs pass
    Tool: Bash
    Preconditions: Dev server running on port 3000
    Steps:
      1. Run `pnpm test:e2e`
      2. Assert exit code 0
      3. Parse output for total passed/failed counts
      4. Assert 0 failed tests
      5. Assert playwright-report generated
    Expected Result: All E2E specs pass (generator, gallery, download, full-flow)
    Failure Indicators: Any test failure, timeout, server connection error
    Evidence: .sisyphus/evidence/task-24-e2e-all-specs.txt (terminal output)
  ```

  **Commit**: YES (Commit #13)
  - Message: `test: add e2e browser tests with playwright`
  - Files: `playwright.config.ts, e2e/generator.spec.ts, e2e/gallery.spec.ts, e2e/download.spec.ts, e2e/full-flow.spec.ts, package.json`
  - Pre-commit: `pnpm test:e2e`

- [x] 25. Build Verification + Final Lint/Typecheck

  **What to do**:
  - Run semua verification commands secara berurutan:
    1. `pnpm typecheck` (tsc --noEmit) — zero type errors
    2. `pnpm lint` — zero lint errors/warnings
    3. `pnpm vitest run` — all unit tests pass
    4. `pnpm build` — Next.js production build succeeds
    5. `pnpm test:e2e` — all E2E tests pass against production build
  - Fix semua issues yang ditemukan:
    - Type errors → fix type annotations
    - Lint warnings → fix code style
    - Test failures → fix tests or implementation
    - Build errors → fix imports, missing deps, etc.
  - Verifikasi production build:
    - `pnpm start` → app berjalan di port 3000
    - Manual smoke test: buka `http://localhost:3000`, verify app loads
  - Final check:
    - Tidak ada `console.log` di production code (kecuali error logging)
    - Tidak ada `as any` atau `@ts-ignore`
    - Tidak ada commented-out code
    - Tidak ada unused imports
    - Semua environment variables documented di `.env.example`

  **Must NOT do**:
  - Jangan optimize performance (v1 — correct first)
  - Jangan tambah fitur baru — fix only
  - Jangan ubah behavior — maintenance only

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Run commands dan fix issues — straightforward maintenance
  - **Skills**: [`code-maintainer`]
    - `code-maintainer`: Clean up code issues, fix lint/type errors
  - **Skills Evaluated but Omitted**:
    - `frontend-architect`: No architectural changes, just fixes

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (final task)
  - **Blocks**: Final Verification Wave (F1-F4)
  - **Blocked By**: Task 24 (E2E tests must pass first)

  **References**:

  **Pattern References**:
  - `package.json` — Script definitions for typecheck, lint, build, test (dari Task 1)
  - `tsconfig.json` — TypeScript config (dari Task 1)
  - `eslint.config.mjs` — ESLint config (dari Task 1)

  **WHY Each Reference Matters**:
  - Build scripts menentukan exact commands yang di-run
  - Config files menentukan rules yang di-enforce

  **Acceptance Criteria**:

  - [ ] `pnpm typecheck` → 0 errors
  - [ ] `pnpm lint` → 0 errors, 0 warnings
  - [ ] `pnpm vitest run` → all tests pass
  - [ ] `pnpm build` → production build succeeds
  - [ ] `pnpm test:e2e` → all E2E tests pass
  - [ ] No `console.log` in production code
  - [ ] No `as any` or `@ts-ignore`
  - [ ] `.env.example` documents all required environment variables

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Full build pipeline passes
    Tool: Bash
    Preconditions: All code from Tasks 1-24 committed
    Steps:
      1. Run `pnpm typecheck` — assert exit code 0
      2. Run `pnpm lint` — assert exit code 0
      3. Run `pnpm vitest run` — assert exit code 0, parse pass/fail counts
      4. Run `pnpm build` — assert exit code 0, assert `.next/` directory created
      5. Run `pnpm start &` — assert server starts on port 3000
      6. Run `curl http://localhost:3000` — assert HTTP 200
      7. Kill server process
    Expected Result: Complete build pipeline passes — typecheck, lint, test, build, serve
    Failure Indicators: Non-zero exit code on any step, build warnings treated as errors
    Evidence: .sisyphus/evidence/task-25-build-pipeline.txt (terminal output)

  Scenario: Code quality check — no slop patterns
    Tool: Bash
    Preconditions: Codebase from Tasks 1-24
    Steps:
      1. Run `grep -r "console.log" src/ --include="*.ts" --include="*.tsx" | grep -v test | grep -v ".test."` — assert empty output
      2. Run `grep -r "as any" src/ --include="*.ts" --include="*.tsx"` — assert empty output
      3. Run `grep -r "@ts-ignore" src/ --include="*.ts" --include="*.tsx"` — assert empty output
      4. Run `grep -r "@ts-expect-error" src/ --include="*.ts" --include="*.tsx"` — assert empty or justified
      5. Verify `.env.example` exists and lists `ARK_API_KEY`
    Expected Result: Clean codebase — no console.log, no type escapes, env documented
    Failure Indicators: Any grep match found, missing .env.example
    Evidence: .sisyphus/evidence/task-25-code-quality.txt (terminal output)
  ```

  **Commit**: YES (Commit #14 — final)
  - Message: `chore: final build verification and cleanup`
  - Files: `any files that needed fixes`
  - Pre-commit: `pnpm typecheck && pnpm lint && pnpm vitest run && pnpm build`

## Final Verification Wave

- [ ] F1. **Plan Compliance Audit** — `oracle`
  Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Code Quality Review** — `unspecified-high`
  Run `pnpm typecheck` + `pnpm lint` + `pnpm vitest run` + `pnpm build`. Review all changed files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names (data/result/item/temp).
  Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **Real Manual QA** — `unspecified-high` (+ `playwright` skill)
  Start from clean state. Execute EVERY QA scenario from EVERY task — follow exact steps, capture evidence. Test cross-task integration (generation → history → download flow). Test edge cases: empty prompt, invalid file upload, oversized file, rapid clicks. Save to `.sisyphus/evidence/final-qa/`.
  Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
  For each task: read "What to do", read actual diff (git log/diff). Verify 1:1 — everything in spec was built (no missing), nothing beyond spec was built (no creep). Check "Must NOT do" compliance. Detect cross-task contamination. Flag unaccounted changes.
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

| Commit | Message | Files | Pre-commit Check |
|--------|---------|-------|-----------------|
| 1 | `chore: scaffold next.js app with tailwind and shadcn/ui` | package.json, tsconfig, tailwind.config, next.config, layout | `pnpm typecheck` |
| 2 | `chore: setup prisma with sqlite schema and migrations` | prisma/schema.prisma, prisma/migrations | `pnpm prisma generate` |
| 3 | `feat: add shared types, config validation, and env schema` | src/types/, src/lib/config.ts, .env.example | `pnpm vitest run` |
| 4 | `feat: add byteplus api client and prompt enhancement service` | src/services/byteplus*, src/services/prompt* | `pnpm vitest run` |
| 5 | `feat: add image generation and storage services` | src/services/generation*, src/services/storage* | `pnpm vitest run` |
| 6 | `feat: add history repository with prisma crud` | src/repositories/history* | `pnpm vitest run` |
| 7 | `feat: add api routes for enhance, generate, history, download` | src/app/api/** | `pnpm vitest run` |
| 8 | `feat: add ui components — layout, form, options, upload` | src/components/** | `pnpm vitest run` |
| 9 | `feat: integrate generator page with api calls` | src/app/page.tsx, src/app/page.test.tsx | `pnpm vitest run` |
| 10 | `feat: add gallery history grid page` | src/app/galeri/page.tsx, src/app/galeri/page.test.tsx | `pnpm vitest run` |
| 11 | `feat: add download dialog with format selection` | src/components/download/** | `pnpm vitest run` |
| 12 | `feat: add loading, error, empty state components + integrate` | src/components/ui/states/** | `pnpm vitest run` |
| 13 | `test: add e2e browser tests with playwright` | playwright.config.ts, e2e/** | `pnpm test:e2e` |
| 14 | `chore: final build verification and cleanup` | various fixes | `pnpm typecheck && pnpm lint && pnpm vitest run && pnpm build` |

---

## Success Criteria

### Verification Commands
```bash
pnpm lint              # Expected: 0 errors
pnpm typecheck         # Expected: 0 errors
pnpm vitest run        # Expected: all tests pass
pnpm build             # Expected: successful build
pnpm exec playwright test  # Expected: all E2E pass
```

### API Smoke Tests
```bash
# Prompt Enhancement
curl -s -X POST http://localhost:3000/api/prompt/enhance \
  -H "content-type: application/json" \
  -d '{"prompt":"seekor kucing astronot"}' | jq '.enhancedPrompt'
# Expected: non-empty string

# Image Generation
curl -s -X POST http://localhost:3000/api/generations \
  -F 'prompt=seekor kucing astronot' \
  -F 'aspectRatio=1:1' \
  -F 'quality=2K' \
  -F 'enhance=true' | jq '.id, .imagePath'
# Expected: id (number), imagePath (string starting with /uploads/)

# History
curl -s http://localhost:3000/api/history | jq '.items[0].id, .items[0].prompt, .total'
# Expected: most recent generation record

# Download with format conversion
curl -s -L "http://localhost:3000/api/history/1/download?format=webp" -o test.webp && file test.webp
# Expected: WebP image data
```

### Final Checklist
- [ ] All "Must Have" requirements present and verified
- [ ] All "Must NOT Have" guardrails respected
- [ ] All Vitest tests pass
- [ ] All Playwright E2E tests pass
- [ ] Production build succeeds
- [ ] Dark mode UI renders correctly
- [ ] All UI text in Bahasa Indonesia
- [ ] API key not exposed in any client-side code
- [ ] Images stored locally and downloadable in PNG/JPEG/WebP

---

## Final Wave Audit Results

**Audit Date**: 2026-03-09  
**Auditors**: F1 (oracle), F2 (unspecified-high), F3 (unspecified-high + playwright), F4 (deep)  
**Overall Status**: 🔴 **REJECTED** — Remediation Required

### Wave Verdicts Summary

| Wave | Reviewer | Verdict | Status | Key Findings |
|------|----------|---------|--------|--------------|
| F1 | Plan Compliance Audit | **REJECT** | ✅ Complete | 22/25 tasks non-compliant |
| F2 | Code Quality Review | **REJECT** | ✅ Complete | 6 major, 6 minor issues |
| F3 | Manual QA Playwright | **PENDING** | ⏳ In Progress | Evidence captured, report incomplete |
| F4 | Scope Fidelity Check | **REJECT** | ✅ Complete | 3 missing must-haves |

---

### F1: Plan Compliance Audit — REJECT

**Compliance Rate**: 3/25 tasks (12%)

#### Compliant Tasks ✅
- Task 2: Prisma + SQLite Schema + Migrations
- Task 3: Shared TypeScript Types + Config Contracts
- Task 4: Environment Validation + Config Module

#### Non-Compliant Tasks 🔴 (22 tasks)

**Category 1: Missing Evidence (Tasks 5-25)**
- Task 5: shadcn/ui + Tailwind Dark Theme — evidence task-specific tidak ada
- Task 6-10: Backend Services — QA scenarios plan tidak dijalankan
- Task 11-14: API Routes — curl evidence tidak ada
- Task 15-19: UI Components — visual/interaction evidence tidak ada
- Task 20-23: UI Integration — Playwright evidence tidak ada
- Task 24: E2E Tests — suite lengkap tidak ada
- Task 25: Build Verification — lint masih 5 warnings

**Category 2: Missing Test Files**
- Task 14: `/api/history/[id]/download/route.test.ts` — tidak ada
- Task 15: `src/components/layout/app-shell.test.tsx` — tidak ada
- Task 16: `src/components/generator/__tests__/prompt-input.test.tsx` — tidak ada
- Task 17: `src/components/generator/__tests__/options-panel.test.tsx` — tidak ada
- Task 18: `src/components/generator/__tests__/image-upload.test.tsx` — tidak ada
- Task 19: `src/components/generator/__tests__/prompt-templates.test.tsx` — tidak ada
- Task 20: `src/app/page.test.tsx` — tidak ada
- Task 21: `src/app/galeri/page.test.tsx` — tidak ada
- Task 22: `src/components/download/__tests__/download-dialog.test.tsx` — tidak ada
- Task 23: `src/components/ui/states/__tests__/states.test.tsx` — tidak ada
- Task 24: `e2e/generator.spec.ts`, `e2e/gallery.spec.ts`, `e2e/download.spec.ts` — tidak ada

**Category 3: Implementation Gaps**
| Task | Gap | Plan Requirement | Actual Implementation |
|------|-----|------------------|----------------------|
| 5 | Dark mode only | Hapus light theme vars | `globals.css:50` masih punya `:root` light tokens |
| 8 | Image result shape | Return `width`, `height` | Tidak dikembalikan |
| 12 | Multi-reference upload | Max 10 files | Single file only |
| 14 | Download default format | Original format | Hardcoded `png` |
| 15 | Layout shell | `app-shell.tsx`, `header.tsx` | Tidak ada, inline di layout |
| 20 | Result display | Unduh + Buat Lagi buttons + info | Tidak ada buttons, tidak ada info |
| 21 | Gallery route | `/galeri` | `/gallery` |
| 21 | Gallery features | Modal detail, pagination, relative time, badge Enhanced | Grid only, no modal, no pagination |
| 22 | Download dialog | Preview, radio group, default original, toast error | No preview, hardcoded default, console.error |
| 23 | State components | `src/components/ui/states/*` reusable | Inline di pages |
| 24 | E2E suite | 5 spec files | 1 spec file only (`homepage.spec.ts`) |

**Category 4: UI Language Compliance**
- ❌ `Web Image` (Navigation.tsx:13)
- ❌ `Beta` (Navigation.tsx:14)
- ❌ `Auto` (GenerationOptions.tsx)
- ❌ `Generated image` (page.tsx)
- ❌ `Template Prompt` (PromptTemplates.tsx) — campur bahasa
- ❌ `Generator` (page tabs)

---

### F2: Code Quality Review — REJECT

**Overall Quality**: Fair  
**Critical Issues**: 0 | **Major Issues**: 6 | **Minor Issues**: 6

#### Category Scores

| Category | Score | Status |
|----------|-------|--------|
| Type Safety | 5/10 | 🔴 Poor |
| Error Handling | 5/10 | 🔴 Poor |
| Code Duplication (DRY) | 6/10 | 🟡 Fair |
| Separation of Concerns | 4/10 | 🔴 Poor |
| Function Complexity | 4/10 | 🔴 Poor |
| Naming & Readability | 7/10 | 🟢 Good |
| Import Health | 8/10 | 🟢 Good |

#### Critical Issues (Must Fix Before Approval)

| ID | Severity | File | Issue | Impact |
|----|----------|------|-------|--------|
| F2-01 | MAJOR | `src/app/api/generations/route.ts:12,79` | `aspectRatio` divalidasi sebagai `z.string()` lalu di-cast ke union type | Type safety bypassed, invalid values bisa masuk |
| F2-02 | MAJOR | `src/services/byteplus-client.ts:45,51,71,77` | Response provider di-cast mentah tanpa schema validation | Runtime error jika response shape berubah |
| F2-03 | MAJOR | `src/app/api/generations/route.ts:22` | Route menumpuk validation, file decoding, orchestration, persistence, response mapping | Maintainability rendah, sulit test, violation SRP |
| F2-04 | MAJOR | `src/app/page.tsx:20` | `HomePage` 240+ baris dengan UI state + network logic + file encoding | Component terlalu kompleks, sulit maintain |
| F2-05 | MAJOR | `src/services/image-generation.ts:39,47` | Typed error dari client dibungkus jadi `Error` generik | Error context hilang, caller tidak bisa handle specific errors |
| F2-06 | MAJOR | `prisma/schema.prisma:7` + `src/types/generation.ts:3` | Type duplication antara Prisma schema dan manual interface | Risk drift, perubahan schema tidak otomatis update types |

#### Minor Issues (Should Fix)

| ID | Severity | File | Issue |
|----|----------|------|-------|
| F2-07 | MINOR | `src/app/page.tsx:27` | `outputFormat` state tidak terhubung ke behavior unduhan |
| F2-08 | MINOR | `src/__tests__/types.test.ts:4,9` | Unused imports menyebabkan lint warnings |
| F2-09 | MINOR | Multiple files | Magic strings untuk MIME types dan model IDs tersebar |
| F2-10 | MINOR | Multiple files | Generic variable names (`data`, `result`) di beberapa scope |
| F2-11 | MINOR | Service/Repository APIs | Missing JSDoc untuk kontrak error dan fallback behavior |
| F2-12 | MINOR | API routes | `console.error` tanpa struktur atau correlation id |

#### Verification Results
```
pnpm lint       → PASS (5 warnings di test file)
pnpm typecheck  → PASS
pnpm build      → PASS
lsp_diagnostics → Clean untuk file prioritas
```

---

### F3: Manual QA Playwright — IN PROGRESS

**Status**: Evidence collection complete, report pending finalization

#### Evidence Captured

| File | Scenario | Status |
|------|----------|--------|
| `f3-1-1-t2i-enhance.png` | Text-to-image dengan enhancement | ✅ Captured |
| `f3-1-2-i2i.png` | Image-to-image dengan reference | ✅ Captured |
| `f3-1-3-no-enhance.png` | Enhancement toggle OFF | ✅ Captured |
| `f3-1-4-aspect-ratio.png` | Aspect ratio selector | ✅ Captured |
| `f3-1-5-quality.png` | Quality selector (1K/2K/4K) | ✅ Captured |
| `f3-1-6-format.png` | Output format selector | ✅ Captured |
| `f3-1-7-loading.png` | Loading state during generation | ✅ Captured |
| `f3-1-8-error-state.png` | Error state display | ✅ Captured |
| `f3-1-9-result-display.png` | Result display after generation | ✅ Captured |
| `f3-2-1-grid.png` | Gallery grid with history | ✅ Captured |
| `f3-3-1-format.png` | Download format selector | ✅ Captured |
| `f3-3-2-download-action.png` | Download action flow | ✅ Captured |
| `f3-3-3-download-error.png` | Download error handling | ✅ Captured |
| `f3-4-1-dark-mode.png` | Dark mode verification | ✅ Captured |
| `f3-4-2-indonesian.png` | Bahasa Indonesia verification | ✅ Captured |
| `f3-4-5-navigation.png` | Navigation flow | ✅ Captured |
| `f3-bug-404-galeri.png` | Bug: 404 route /galeri | ⚠️ Bug found |

#### Known Issues from F3
- Route `/galeri` returns 404 — actual route is `/gallery`
- Dev server log captured in `f3-dev-server.log`

---

### F4: Scope Fidelity Check — REJECT

**Guardrail Compliance**: 13/13 ✅ (No violations)  
**Must Have Compliance**: 7/10 ⚠️ (3 gaps)

#### "Must NOT Have" — All Compliant ✅

| Guardrail | Status | Evidence |
|-----------|--------|----------|
| No authentication | ✅ COMPLIANT | grep: no matches for auth/login/register/session |
| No social features | ✅ COMPLIANT | grep: no matches for share/public/follow/like |
| No billing system | ✅ COMPLIANT | grep: no matches for billing/payment/stripe/subscription |
| No multi-user support | ✅ COMPLIANT | Schema no userId/ownerId, single-user design |
| No cloud storage | ✅ COMPLIANT | LocalStorageService di `src/services/storage.ts` |
| No WebSockets/workers | ✅ COMPLIANT | grep: no websocket/socket.io/worker/queue |
| No canvas editing | ✅ COMPLIANT | grep: no canvas/mask/upscale/crop/editor |
| No advanced gallery | ✅ COMPLIANT | No folder/tag/search/favorite/bulk features |
| No delete/archive/retry | ✅ COMPLIANT | Repository append-only, no DELETE/PUT/PATCH |
| No admin dashboard | ✅ COMPLIANT | No admin routes or config UI |
| No mobile-native app | ✅ COMPLIANT | Web-only Next.js stack |
| No batch generation | ✅ COMPLIANT | `n: 1` enforced in client |
| No prompt marketplace | ✅ COMPLIANT | Templates hardcoded local only |

#### "Must Have" — 3 Gaps 🔴

| Requirement | Status | Gap | Evidence |
|-------------|--------|-----|----------|
| Server-side API proxy | ✅ IMPLEMENTED | - | `src/services/byteplus-client.ts:32` |
| Download remote to local | ✅ IMPLEMENTED | - | `src/services/image-generation.ts:33,46` |
| Format conversion via sharp | ✅ IMPLEMENTED | - | `src/app/api/history/[id]/download/route.ts:33` |
| SQLite stores paths not blobs | ✅ IMPLEMENTED | - | `prisma/schema.prisma:16` |
| UI text Bahasa Indonesia | ⚠️ PARTIAL | Masih ada string Inggris | Navigation.tsx:13,14; GenerationOptions.tsx; page.tsx |
| Dark mode only styling | ❌ MISSING | Light tokens di `globals.css:50` | `:root` masih punya light theme vars |
| Prompt enhancement toggle | ✅ IMPLEMENTED | - | `src/app/page.tsx:23`, fallback di `prompt-enhance.ts:20` |
| Double-submit prevention | ✅ IMPLEMENTED | - | Button disabled saat loading |
| Upload validation server-side | ⚠️ PARTIAL | Hanya single file, bukan max 10 | `src/app/api/generations/route.ts:57,67` |
| TDD: test sebelum implementasi | ❌ UNVERIFIED | Evidence RED-before-GREEN tidak lengkap | Evidence hanya task 1-4 |

---

## Remediation Plan

**Priority**: P0 (Critical) → P1 (Major) → P2 (Minor)

### Wave R1: Fix Critical Code Quality (F2 Issues) — P0

**Goal**: Address 6 major code quality issues before re-audit

| Task | Description | Files | Acceptance Criteria |
|------|-------------|-------|---------------------|
| R1-1 | Extract validation helper dari `generations/route.ts` | `src/app/api/generations/route.ts`, `src/lib/validation.ts` | Route < 100 baris, validation logic extracted |
| R1-2 | Tambah schema validation untuk BytePlus response | `src/services/byteplus-client.ts`, `src/schemas/byteplus.ts` | No more `as` cast, Zod schema validation |
| R1-3 | Pecah HomePage jadi custom hooks + presentational | `src/app/page.tsx` → `src/hooks/useGenerator.ts`, `src/components/generator/GeneratorPage.tsx` | Component < 100 baris, hooks terpisah |
| R1-4 | Preserve typed error di service layer | `src/services/image-generation.ts`, `src/lib/errors.ts` | Domain errors dengan context, no generic Error |
| R1-5 | Fix aspectRatio type safety | `src/app/api/generations/route.ts`, `src/types/api.ts` | Zod enum validation, no cast |
| R1-6 | Derive types dari Prisma schema | `src/types/generation.ts`, `prisma/schema.prisma` | No manual duplication, types from Prisma |

### Wave R2: Complete Missing Tests (F1 Issues) — P0

**Goal**: Create all missing test files per plan

| Task | Description | Files | Acceptance Criteria |
|------|-------------|-------|---------------------|
| R2-1 | Download route test | `src/app/api/history/[id]/download/route.test.ts` | Test format conversion, error handling |
| R2-2 | UI components tests (Wave 4) | `src/components/generator/__tests__/*.tsx` | 5+ tests per component |
| R2-3 | Generator page test | `src/app/page.test.tsx` | Test full flow, error states, loading |
| R2-4 | Gallery page test | `src/app/galeri/page.test.tsx` | Test grid, empty state, pagination |
| R2-5 | Download dialog test | `src/components/download/__tests__/download-dialog.test.tsx` | Test format selection, download flow |
| R2-6 | State components tests | `src/components/ui/states/__tests__/states.test.tsx` | 7+ tests for all state components |
| R2-7 | E2E suite | `e2e/generator.spec.ts`, `e2e/gallery.spec.ts`, `e2e/download.spec.ts` | Full flow coverage |
| R2-8 | Add test:e2e scripts | `package.json` | `test:e2e`, `test:e2e:ui` commands |

### Wave R3: Fix UI Compliance (F1, F4 Issues) — P1

**Goal**: 100% Bahasa Indonesia, strict dark mode only

| Task | Description | Files | Acceptance Criteria |
|------|-------------|-------|---------------------|
| R3-1 | Hapus light theme tokens | `src/app/globals.css` | Only `.dark` vars, no `:root` light vars |
| R3-2 | Translate remaining English strings | `src/components/layout/Navigation.tsx`, `src/app/page.tsx`, `src/components/generator/*.tsx` | 100% Indonesian UI text |
| R3-3 | Fix route path `/galeri` | `src/app/gallery/` → `src/app/galeri/`, Navigation links | Route matches plan |
| R3-4 | Implement multi-file upload validation | `src/app/api/generations/route.ts`, `src/components/generator/ReferenceImageUpload.tsx` | Max 10 files, 10MB each, server validation |

### Wave R4: Complete Evidence (F1 Issues) — P1

**Goal**: Execute and document all QA scenarios

| Task | Description | Evidence Path | Acceptance Criteria |
|------|-------------|---------------|---------------------|
| R4-1 | Task 5-10 QA scenarios | `.sisyphus/evidence/task-{5-10}-*.txt` | All scenarios executed, evidence saved |
| R4-2 | Task 11-14 curl tests | `.sisyphus/evidence/task-{11-14}-curl.txt` | API smoke tests per plan |
| R4-3 | Task 15-19 component tests | `.sisyphus/evidence/task-{15-19}-*.png` | Visual/interaction evidence |
| R4-4 | Task 20-23 integration tests | `.sisyphus/evidence/task-{20-23}-*.png` | Playwright flows |
| R4-5 | Task 24 E2E execution | `.sisyphus/evidence/task-24-e2e/*.png` | Full E2E suite run |
| R4-6 | Task 25 final verification | `.sisyphus/evidence/task-25-*.txt` | lint/typecheck/test/build all pass |

### Wave R5: Re-Run Final Wave — P0

**Goal**: Pass all 4 Final Wave reviewers

| Reviewer | Session | Success Criteria |
|----------|---------|------------------|
| F1 | Plan Compliance | 25/25 tasks compliant, all evidence present |
| F2 | Code Quality | All major issues fixed, scores > 7/10 |
| F3 | Manual QA | All scenarios pass, no critical bugs |
| F4 | Scope Fidelity | 10/10 must-haves implemented |

---

## Remediation Progress Tracker

| Wave | Tasks | Status | Started | Completed | Notes |
|------|-------|--------|---------|-----------|-------|
| R1 | R1-1 to R1-6 | 🔴 Pending | - | - | Blocker: Must complete before F2 re-audit |
| R2 | R2-1 to R2-8 | 🔴 Pending | - | - | Blocker: Must complete before F1 re-audit |
| R3 | R3-1 to R3-4 | 🔴 Pending | - | - | Required for F1/F4 compliance |
| R4 | R4-1 to R4-6 | 🔴 Pending | - | - | Evidence gap closure |
| R5 | F1-F4 re-audit | 🔴 Pending | - | - | Final approval gate |

---

## Next Session Action Plan

1. **Start with R1** — Fix critical code quality issues (F2 findings)
2. **Then R2** — Create missing test files
3. **Then R3** — Fix UI compliance
4. **Then R4** — Execute and document QA scenarios
5. **Finally R5** — Re-run Final Wave audit

**Estimated Effort**: Large (5 remediation waves)  
**Critical Path**: R1 → R2 → R5 (F2 and F1 are blocking)  
**Parallel Execution**: R3 and R4 can run parallel after R1-R2 complete
