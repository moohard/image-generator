# Suggested Commands

## Development
```bash
pnpm dev          # Jalankan dev server di http://localhost:3000
pnpm build        # Build production
pnpm start        # Jalankan production server (setelah build)
pnpm lint         # Jalankan ESLint
```

## shadcn Component Management
```bash
pnpm dlx shadcn@latest add <component>   # Tambah komponen shadcn
pnpm dlx shadcn@latest init              # Inisialisasi shadcn (jika belum)
```

## Package Management (gunakan pnpm!)
```bash
pnpm install                  # Install semua dependencies
pnpm add <package>            # Tambah dependency
pnpm add -D <package>         # Tambah dev dependency
pnpm remove <package>         # Hapus dependency
```

## Git
```bash
git status
git add .
git commit -m "feat: ..."
git log --oneline
```

## Utility
```bash
ls -la                        # List file dengan detail
find . -name "*.tsx" -not -path "*/node_modules/*"   # Cari file TSX
grep -r "pattern" app/        # Cari pattern di folder app
```

## TypeScript Check
```bash
pnpm exec tsc --noEmit        # Type check tanpa emit
```

## Catatan
- Tidak ada test runner yang terkonfigurasi saat ini
- Tidak ada formatter seperti Prettier yang terkonfigurasi (bisa ditambahkan)
- Package manager wajib menggunakan **pnpm** (ada pnpm-lock.yaml)
