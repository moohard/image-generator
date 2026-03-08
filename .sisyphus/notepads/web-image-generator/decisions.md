# Decisions — web-image-generator

## [2026-03-08] Session Start

### Tech Stack Aktual
- Next.js 16.1.6 (plan bilang 15, tapi 16 sudah ada — lanjutkan dengan 16)
- Tailwind CSS v4 (plan bilang v3 config, tapi v4 pakai PostCSS berbeda)
- shadcn/ui v4 — perlu cek kompatibilitas dengan Tailwind v4

### Keputusan Arsitektur
- Tetap gunakan `src/` directory (plan requirement) — migrate dari `app/` ke `src/app/`
- Gunakan App Router (sudah ada)
- SQLite + Prisma untuk persistence
- `uploads/` directory untuk local image storage
