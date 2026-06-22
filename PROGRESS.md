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

### Open decision for Milestone 3
- `product_instances.manual_id` is NOT NULL (per implementation_plan.md), so the
  unclaimed brand (Norske) currently has no scannable instance. To demo the
  "unclaimed / gap UX" via QR, we likely need to make `manual_id` nullable.
  Flagged for sign-off before building the consumer portal.

### Environment notes
- Supabase MCP runs via `node` against a locally-installed server in
  `.mcp-tools/` (gitignored) — chosen because `npx` was failing on a
  root-owned `~/.npm` cache and booting too slowly for the harness.
- `.env.local` has public values prefilled; three secret keys
  (service role, Anthropic, OpenAI) still need to be pasted.
