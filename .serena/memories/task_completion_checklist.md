# Checklist Penyelesaian Task

## Setelah Setiap Task Selesai

### 1. Type Check
```bash
pnpm exec tsc --noEmit
```
Pastikan tidak ada TypeScript error.

### 2. Lint
```bash
pnpm lint
```
Pastikan tidak ada ESLint warnings/errors.

### 3. Build Check (untuk perubahan signifikan)
```bash
pnpm build
```
Pastikan build production berhasil tanpa error.

### 4. Visual Check
```bash
pnpm dev
# Buka http://localhost:3000
```
Verifikasi tampilan di browser.

### 5. Review Code
- Pastikan tidak ada `console.log` yang tertinggal
- Pastikan import tidak ada yang unused
- Pastikan naming convention sesuai
- Pastikan tidak ada hardcoded values yang seharusnya menjadi konstanta/env vars

### 6. Git Commit (Atomic Commits)
```bash
git add .
git commit -m "type(scope): deskripsi singkat"
```

**Format commit message:**
- `feat:` - fitur baru
- `fix:` - bug fix
- `style:` - perubahan styling/CSS
- `refactor:` - refactoring tanpa perubahan fungsionalitas
- `chore:` - update dependencies, konfigurasi
- `docs:` - perubahan dokumentasi

## Catatan
- Belum ada test runner → fokus pada type safety dan lint
- Bila ada Prettier, jalankan `pnpm format` sebelum commit
