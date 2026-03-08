# Project Overview: web-image

## Tujuan Proyek
Proyek Next.js yang di-bootstrap dengan `create-next-app`. Nama proyek adalah `web-image`, kemungkinan besar digunakan sebagai aplikasi web yang berhubungan dengan penanganan/tampilan gambar. Saat ini masih dalam tahap awal (starter template).

## Tech Stack
- **Framework**: Next.js 16.1.6 (App Router)
- **UI Library**: React 19.2.3 + React DOM 19.2.3
- **Bahasa**: TypeScript 5 (strict mode)
- **Styling**: Tailwind CSS v4 + PostCSS
- **Font**: Geist Sans & Geist Mono (via next/font/google)
- **Component Library**: shadcn (v4.0.2) - terinstall sebagai dev dependency
- **Package Manager**: pnpm (ada pnpm-lock.yaml & pnpm-workspace.yaml)
- **Linting**: ESLint 9 dengan eslint-config-next

## Struktur Kodebase
```
web-image/
├── app/                    # Next.js App Router
│   ├── globals.css         # Global styles (Tailwind v4 import)
│   ├── layout.tsx          # Root layout dengan Geist font
│   ├── page.tsx            # Halaman utama
│   └── favicon.ico
├── public/                 # Static assets
├── .next/                  # Build output (auto-generated)
├── .serena/                # Serena memory
├── .sisyphus/              # Sisyphus plans
├── next.config.ts          # Next.js konfigurasi
├── tsconfig.json           # TypeScript config
├── eslint.config.mjs       # ESLint flat config
├── postcss.config.mjs      # PostCSS config
├── pnpm-workspace.yaml     # pnpm workspace config
└── package.json
```

## Catatan Penting
- Menggunakan **Next.js App Router** (bukan Pages Router)
- Path alias `@/*` mengarah ke root project
- TypeScript strict mode aktif
- Tailwind v4 menggunakan sintaks `@import "tailwindcss"` (bukan @tailwind directives)
- shadcn tersedia untuk penambahan UI components
