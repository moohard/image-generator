# Problems — web-image-generator

## [2026-03-08] Session Start

### Unresolved Blockers
- (belum ada — project baru mulai)

## 2026-03-09 - Outstanding Problems (F4)
- Belum ada mekanisme audit trail yang membuktikan urutan TDD (RED sebelum implementasi) untuk seluruh wave.
- Kontrak upload multi-file di plan tidak sinkron dengan desain endpoint aktual yang single-file.

## [2026-03-09] F1 Outstanding Compliance Problems

- Verdict audit F1: REJECT.
- Root cause utama: mismatch antara implementasi aktual dengan deliverable plan pada evidence QA, file test, dan kelengkapan fitur Wave 4-6.
- Perbaikan minimal untuk audit ulang: lengkapi evidence 5-25, buat test files yang hilang, hilangkan literal UI Inggris, rapikan dark-only theme, dan tambahkan suite E2E + script `test:e2e`.

## 2026-03-09 - F3 Outstanding Problems
- Release gate QA manual F3: REJECT.
- Dua critical path utama belum lolos end-to-end: generate result tidak pernah berhasil, dan download dari gallery gagal.
- Environment/test data tidak mendukung verifikasi empty state tanpa tindakan destruktif karena gallery sudah terisi record seed.
