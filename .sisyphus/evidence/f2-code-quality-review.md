# F2: Code Quality Review Report

## Executive Summary
- Overall Quality: Fair
- Critical Issues: 0
- Major Issues: 6
- Minor Issues: 6
- Verification Run:
  - `pnpm lint`: pass with 5 warnings, all isolated to `src/__tests__/types.test.ts:4`
  - `pnpm typecheck`: pass
  - `pnpm build`: pass
  - `lsp_diagnostics`: clean for `src/services/byteplus-client.ts`, `src/services/image-generation.ts`, `src/app/api/generations/route.ts`, `src/app/page.tsx`, `src/repositories/history.ts`

## Category Assessment

### 1. Type Safety
Score: 5/10
Issues:
- `aspectRatio` divalidasi sebagai string bebas di `src/app/api/generations/route.ts:12`, lalu dipaksa menjadi literal `'auto'` di `src/app/api/generations/route.ts:79`; ini menonaktifkan perlindungan union type `AspectRatio`.
- Response dari provider dipercaya lewat cast mentah di `src/services/byteplus-client.ts:45`, `src/services/byteplus-client.ts:51`, `src/services/byteplus-client.ts:71`, dan `src/services/byteplus-client.ts:77` tanpa schema validation.
- Tipe domain diduplikasi manual antara `prisma/schema.prisma:7` dan `src/types/generation.ts:3`, sehingga perubahan schema mudah membuat drift.
- `GenerationRecord.aspectRatio` dan `GenerationRecord.quality` diturunkan menjadi `string` di `src/types/generation.ts:8`, `src/types/generation.ts:9`, jadi type-safe end-to-end tidak tercapai.
- Download route masih bergantung pada cast `OutputFormat` dan `BodyInit` di `src/app/api/history/[id]/download/route.ts:19` dan `src/app/api/history/[id]/download/route.ts:38`.

### 2. Error Handling
Score: 5/10
Issues:
- `BytePlusApiError` sudah punya `status` dan `retryable`, tetapi informasi itu hilang karena service melempar `Error` generik di `src/services/image-generation.ts:39` dan `src/services/image-generation.ts:47`.
- API route utama mereduksi semua kegagalan menjadi HTTP 500 generik di `src/app/api/generations/route.ts:104`, sehingga rate-limit, invalid upstream response, dan storage failure tidak bisa dibedakan.
- `chatCompletion()` mengakses `data.choices[0]` tanpa guard di `src/services/byteplus-client.ts:78`; bila provider mengembalikan array kosong, error runtime akan muncul di luar kontrak eksplisit.
- Fallback enhancement menelan error sepenuhnya di `src/services/prompt-enhance.ts:10`, sehingga degradasi provider tidak terobservasi.
- Logging masih memakai `console.error` langsung di route (`src/app/api/generations/route.ts:105`, `src/app/api/history/route.ts:23`, `src/app/api/prompt/enhance/route.ts:33`, `src/app/api/history/[id]/download/route.ts:46`) tanpa struktur atau correlation id.

### 3. Code Duplication (DRY)
Score: 6/10
Issues:
- Pola parsing error Zod yang sama diulang di `src/app/api/generations/route.ts:27` dan `src/app/api/prompt/enhance/route.ts:16`, dan implementasinya rapuh karena membaca `parsed.error.message` sebagai JSON string.
- `BytePlusClient.generateImage()` dan `BytePlusClient.chatCompletion()` menduplikasi fetch setup, header, retryable detection, dan parsing error di `src/services/byteplus-client.ts:20` dan `src/services/byteplus-client.ts:54`.
- Model default di-hardcode di beberapa tempat (`src/services/byteplus-client.ts:22`, `src/services/byteplus-client.ts:62`, `src/services/prompt-enhance.ts:18`) padahal konfigurasi model juga tersedia di `src/lib/config.ts:5`.
- Definisi data generation direplikasi antara Prisma schema dan interface buatan tangan (`prisma/schema.prisma:7`, `src/types/generation.ts:3`).

### 4. Separation of Concerns
Score: 4/10
Issues:
- `HomePage` di `src/app/page.tsx:20` memegang state UI, orchestration network, encoding file, refresh history, dan rendering layout dalam satu komponen.
- Route `POST` di `src/app/api/generations/route.ts:22` menggabungkan validation, prompt enhancement, decoding base64, validasi magic-bytes, orchestration image generation, persistence, dan response mapping.
- State `outputFormat` di `src/app/page.tsx:27` hanya dipakai untuk menggerakkan UI `GenerationOptions` (`src/app/page.tsx:175`) dan tidak masuk ke request atau `DownloadDialog`; ini boundary tanggung jawab yang kabur.
- Repository layer sendiri cukup bersih; `src/repositories/history.ts:4` tetap tipis dan tidak mencampur concern lain.

### 5. Function Complexity
Score: 4/10
Issues:
- `HomePage` adalah komponen besar 240+ baris dengan banyak state dan beberapa branch render, mulai di `src/app/page.tsx:20`.
- `POST` generation route adalah fungsi panjang dengan beberapa responsibility dan nested validation, mulai di `src/app/api/generations/route.ts:22`.
- `handleGenerate()` melakukan konversi file manual byte-per-byte di `src/app/page.tsx:72`; ini menambah noise logika dan membuat fungsi lebih sulit diuji.
- `generateImage()` di `src/services/image-generation.ts:5` masih cukup terbaca, tetapi download/save pipeline lebih tepat jika dipisah ke helper yang lebih kecil agar error mapping lebih rapi.

### 6. Naming & Readability
Score: 7/10
Issues:
- Naming mayoritas deskriptif dan mudah diikuti.
- Variabel generik seperti `data`, `result`, dan `body` dipakai berulang di beberapa scope (`src/app/page.tsx:51`, `src/app/page.tsx:54`, `src/app/page.tsx:94`, `src/app/page.tsx:98`, `src/app/api/generations/route.ts:24`, `src/app/api/generations/route.ts:46`, `src/app/api/generations/route.ts:78`), sehingga intent lokal tidak selalu langsung jelas.
- Magic value untuk MIME dan model ID tersebar di beberapa file, sehingga pembaca harus melompat lintas file untuk memahami sumber kebenaran.
- Exported service/repository API belum diberi JSDoc, jadi kontrak error dan fallback behavior masih tersirat lewat implementasi, bukan dokumentasi.

### 7. Import Health
Score: 8/10
Issues:
- Tidak ada diagnostic import/circular dependency pada file implementasi yang direview.
- `pnpm lint` menemukan unused type imports hanya di test file `src/__tests__/types.test.ts:4` dan `src/__tests__/types.test.ts:9`; implementation path bersih.
- Tidak ada side-effect import mencurigakan pada file prioritas.

## File-by-File Review

### `src/services/byteplus-client.ts`
- Strengths: Boundary client terhadap provider jelas; custom `BytePlusApiError` adalah fondasi yang baik untuk memisahkan error transport dari domain.
- Issues: Parsing response masih mengandalkan cast mentah; duplicate request/error logic antar method; `chatCompletion()` tidak mengamankan `choices[0]`; default model tersebar.
- Suggestions: Buat helper private `request<T>()` + schema validator, dan biarkan `BytePlusApiError` menjadi satu-satunya error transport yang keluar dari class ini.

### `src/services/image-generation.ts`
- Strengths: Orchestration linear dan dependency di-inject lewat parameter `client` + `storage`, jadi relatif testable.
- Issues: Error context dibungkus ulang sebagai `Error` generik; nama file output di-hardcode; tidak ada pemetaan typed error dari download/save step; respons provider diasumsikan selalu punya `data[0]` yang valid.
- Suggestions: Gunakan error union/domain error yang mempertahankan cause asli, dan ekstrak pipeline download/save menjadi helper terpisah.

### `src/app/api/generations/route.ts`
- Strengths: Route sudah memakai schema validation dan repository/service layer terpisah.
- Issues: Ini file paling padat responsibility; schema `aspectRatio` terlalu longgar; ada cast yang menipu type system; metadata `referenceFileSizeMb` dan `referenceFileMime` diterima tetapi tidak benar-benar dipakai; error handling meratakan semua failure menjadi 500.
- Suggestions: Pindahkan decoding/validation file ke helper khusus, gunakan enum Zod untuk `aspectRatio`, dan map typed error ke status code yang tepat.

### `src/app/page.tsx`
- Strengths: UI state dan loading state cukup jelas; nama handler cukup deskriptif; UX dasar generator mudah diikuti.
- Issues: Komponen terlalu gemuk; network logic dan file encoding hidup di layer UI; `outputFormat` menjadi state yang tidak punya efek bisnis nyata; `loadHistory()` dipanggil tanpa mengekspresikan dependency/intent yang lebih formal.
- Suggestions: Pindahkan mutation/fetch logic ke custom hook (`useGenerateImage`, `useHistory`), ekstrak panel generator menjadi container/presentational split, dan hilangkan state yang tidak mengubah perilaku nyata.

### `src/repositories/history.ts`
- Strengths: Sangat sederhana, fokus, dan konsisten; repository tidak mencampur concern selain data access.
- Issues: Type repository masih bertumpu pada interface manual yang bisa drift dari Prisma schema; options object belum punya type alias/domain contract sendiri.
- Suggestions: Gunakan type turunan Prisma untuk record/create input, atau sediakan mapper eksplisit bila ingin domain model terpisah.

## Critical Issues (Must Fix)

- MAJOR: Type contract `aspectRatio` dibypass lewat `z.string()` + cast palsu di `src/app/api/generations/route.ts:12` dan `src/app/api/generations/route.ts:79`.
- MAJOR: Response provider tidak divalidasi sebelum dipakai di `src/services/byteplus-client.ts:51` dan `src/services/byteplus-client.ts:77`.
- MAJOR: Route generation memikul terlalu banyak responsibility di `src/app/api/generations/route.ts:22`, sehingga maintainability dan testability turun signifikan.
- MAJOR: `HomePage` terlalu berat dan mencampur UI dengan orchestration/networking di `src/app/page.tsx:20`.
- MAJOR: Structured error information hilang saat service membungkus ulang error di `src/services/image-generation.ts:39` dan `src/services/image-generation.ts:47`.
- MAJOR: Type/domain duplication antara Prisma schema dan interface manual (`prisma/schema.prisma:7`, `src/types/generation.ts:3`) meningkatkan risiko drift.
- MINOR: `outputFormat` menjadi state buntu di `src/app/page.tsx:27` dan tidak terhubung ke perilaku unduhan aktual.
- MINOR: Unused imports pada `src/__tests__/types.test.ts:4` dan `src/__tests__/types.test.ts:9` membuat `pnpm lint` tidak benar-benar bersih.

## Suggestions for Improvement

- Tambahkan `schemas` untuk response BytePlus dan lakukan parsing di client layer, bukan dengan `as` cast.
- Ekstrak helper bersama untuk `validationErrorResponse()` dan `apiErrorResponse()` agar route tidak mengulang pola yang sama.
- Ubah `HistoryRepository` agar memakai type turunan Prisma (`Prisma.GenerationGetPayload`/`Prisma.GenerationCreateInput`) atau mapper domain eksplisit.
- Pecah `HomePage` menjadi hook data (`useGenerator`, `useHistory`) dan komponen presentational agar SRP lebih terjaga.
- Gunakan model config sebagai single source of truth; hindari hardcoded fallback yang tersebar.
- Ganti `console.error` dengan logging util terstruktur minimal yang menyimpan context layer, message, dan cause.
- Tambahkan JSDoc singkat pada exported service/repository API yang punya fallback atau kontrak error non-trivial.

## Final Verdict

**REJECT**

Reason: Kode ini stabil secara build/typecheck, tetapi jalur inti generasi gambar masih melanggar beberapa prinsip maintainability penting: type safety dibypass di boundary request/provider, orchestration terlalu menumpuk di `src/app/api/generations/route.ts:22` dan `src/app/page.tsx:20`, serta error handling kehilangan struktur saat melewati layer service. Sebelum dianggap approve untuk kualitas kode, isu-isu mayor tersebut perlu dirapikan agar kontrak data, boundary layer, dan perilaku error lebih bisa dipelihara.
