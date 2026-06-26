# Clueme Progress

## Milestone 1 — Database Schema & Vector Search Foundation ✅
- Enabled `pgvector` (vector 0.8.0).
- Created all 8 tables via Supabase MCP migrations: `brands`, `brand_users`,
  `skus`, `manuals`, `manual_chunks` (VECTOR(1536)), `product_instances`,
  `queries`, `consumer_wallets`.
- Per-table `GRANT` to anon/authenticated + RLS enabled on every table
  (policies deferred to Milestone 4 with auth).
- Added 3 performance indexes and the `match_chunks` vector similarity function
  (version-aware via optional `filter_manual_id`, fixed search_path).
- Created Storage buckets `pdfs` (private) and `logos` (public).
- Seeded 5 brands (Halden, Brava, Lumi, Ferra claimed; Norske unclaimed),
  5 SKUs, 4 placeholder manuals, 8 product instances (claimed only),
  8 sample queries.
- Scaffolded Next.js 14 (App Router, TS, Tailwind) with SPEC design tokens +
  Instrument Serif / IBM Plex Sans / IBM Plex Mono fonts, and `@supabase/ssr`
  client/server helpers. Build passes clean.

### Milestone 1 review fixes ✅ (commit cec413e)
- Exported `supabase/schema.sql` + `supabase/seed.sql` for version control.
- Made `product_instances.manual_id` NULLABLE so unclaimed brands can have
  scannable instances (resolves the open decision below).
- Added root `middleware.ts` for `@supabase/ssr` session refresh.

## Milestone 2a — PDF Ingestion & Embedding Pipeline ✅
- `lib/env.ts` — central secret accessor; throws a clear error if a key is missing.
- `lib/supabase/admin.ts` — service-role client (bypasses RLS) for server-side
  ingestion writes.
- `lib/pdf/extract.ts` — text extraction. Primary path: `pdf-parse` per-page.
  Fallback for scanned PDFs: Claude native PDF document input (vision OCR).
- `lib/pdf/chunk.ts` — 500–1000 char chunks, never crossing a page; carries a
  heuristic section title forward across pages for citations.
- `lib/embeddings/openai.ts` — batched `text-embedding-3-small` (1536-d) calls.
- `lib/db/chunks.ts` — batched insert into `manual_chunks`; clears prior chunks
  on re-ingest (idempotent). Embeddings written in pgvector text format.
- `app/actions/pdf.ts` — `ingestManual(formData)` server action: validate →
  store PDF in `pdfs` bucket → link manual → extract → chunk → embed → insert.
  32MB upload cap. Not called anywhere yet (no API spend until a real upload).
- Build passes clean (no API calls made during build).

### Deviations from implementation_plan.md (for review)
- **pdfjs-dist dropped.** Plan rasterised scanned pages with pdfjs-dist for
  Vision OCR; that needs a fragile native canvas dep on Vercel. Instead we send
  the PDF to Claude as a native `document` block — same outcome, no native build.
- **pdf-parse pinned to v1.1.x.** v2.4.5 publishes an empty `dist/` (broken).
- **@anthropic-ai/sdk upgraded** 0.32 → 0.106 so the `document` PDF block and
  current model IDs are typed.

### Environment notes
- Supabase MCP runs via `node` against a locally-installed server in
  `.mcp-tools/` (gitignored) — chosen because `npx` was failing on a
  root-owned `~/.npm` cache and booting too slowly for the harness.
- `.env.local` now has all three secret keys (service role, Anthropic, OpenAI).
- Build-time fonts: `next/font/google` fetches IBM Plex Sans at build; this
  briefly failed on a flaky connection and succeeded on retry. If CI/offline
  builds need to be reliable, consider self-hosting via `next/font/local`.
