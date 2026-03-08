# Code Style & Conventions

## TypeScript
- **Strict mode aktif** - semua type harus eksplisit
- Gunakan `type` untuk type aliases, `interface` untuk object shapes
- Path alias `@/*` untuk import dari root (contoh: `import { Button } from "@/components/ui/button"`)
- Hindari `any`, gunakan `unknown` bila perlu type yang fleksibel

## React / Next.js (App Router)
- Semua file di `app/` menggunakan **App Router** convention
- Server Components secara default (tidak perlu "use client" kecuali butuh interaktivitas)
- Tambahkan `"use client"` di bagian atas file bila menggunakan hooks atau event handlers
- Gunakan `next/image` untuk semua gambar (bukan `<img>` biasa) - sudah terlihat di page.tsx
- Gunakan `next/font` untuk optimasi font
- Metadata di-export dari `layout.tsx` atau `page.tsx`

## Styling (Tailwind CSS v4)
- Gunakan utility classes Tailwind
- `globals.css` menggunakan `@import "tailwindcss"` (sintaks Tailwind v4)
- Variabel CSS didefinisikan di `:root` dalam `globals.css`
- Dark mode via `@media (prefers-color-scheme: dark)` dan `dark:` variant
- shadcn components tersedia untuk UI yang lebih kompleks

## Penamaan
- **Komponen**: PascalCase (contoh: `UserProfile`, `ImageGallery`)
- **File komponen**: kebab-case (contoh: `user-profile.tsx`, `image-gallery.tsx`)
- **Fungsi/variabel**: camelCase (contoh: `handleClick`, `imageUrl`)
- **Konstanta global**: UPPER_SNAKE_CASE (contoh: `MAX_FILE_SIZE`)
- **Folder**: kebab-case

## Struktur File Komponen
```tsx
// 1. Imports
import type { Metadata } from "next";

// 2. Types/Interfaces
interface Props {
  title: string;
}

// 3. Constants (bila ada)

// 4. Component
export default function MyComponent({ title }: Props) {
  return <div>{title}</div>;
}
```

## Linting
- ESLint 9 dengan flat config (`eslint.config.mjs`)
- Menggunakan `eslint-config-next/core-web-vitals` dan `eslint-config-next/typescript`
- Jalankan `pnpm lint` untuk check
