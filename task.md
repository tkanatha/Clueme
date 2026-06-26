# Clueme Implementation Tasks

This checklist serves as the roadmap for code execution in Claude Code. Track progress by checking off tasks as they are implemented.

## Milestone 1: Database Schema & Vector Search Foundation — COMPLETE
- [x] Create `schema.sql` containing the Postgres table structures:
  - [x] `brands` table
  - [x] `brand_users` table
  - [x] `skus` table
  - [x] `manuals` table
  - [x] `manual_chunks` table (incorporate `pgvector` extension and 1536-dimension column)
  - [x] `product_instances` table (manual_id made NULLABLE for unclaimed brands)
  - [x] `queries` table
  - [x] `consumer_wallets` table
- [x] Add performance indexes on lookup columns:
  - [x] `idx_manual_chunks_manual_id`
  - [x] `idx_product_instances_sku_id`
  - [x] `idx_queries_product_instance_id`
- [x] Create the Postgres `match_chunks` vector similarity database function.
- [x] Initialize the Supabase project, run the SQL schema, and configure Auth/Storage policies. (RLS enabled per-table + grants; row policies deferred to Milestone 4 with auth. Storage buckets `pdfs`/`logos` created.)
- [x] Create a seeding script to populate database with demo brands (Halden, Brava, Lumi, Ferra, Norske) and their initial SKUs/manual configurations.

## Milestone 2a: PDF Ingestion & Embedding Pipeline — COMPLETE
- [x] Implement Next.js upload API / Server Action for brand rep uploads. (`app/actions/pdf.ts`)
- [x] Build the PDF text extraction module: (`lib/pdf/extract.ts`)
  - [x] `pdf-parse` implementation for direct text. (pinned v1.1.x; v2 ships broken)
  - [x] Fallback page-by-page Claude Vision integration for scanned pages. (uses Claude's native PDF document input instead of pdfjs-dist rasterisation — no native canvas dep)
- [x] Build text chunking utility (500–1000 characters) preserving metadata (page number, section headings). (`lib/pdf/chunk.ts`)
- [x] Write integration logic with OpenAI `text-embedding-3-small` API. (`lib/embeddings/openai.ts`)
- [x] Store chunk objects and embeddings in the `manual_chunks` table. (`lib/db/chunks.ts`)

## Milestone 2b: Vector Retrieval & Grounded AI Chat
- [ ] Write the vector retrieval query calling the `match_chunks` Supabase RPC.
- [ ] Implement logic to assemble query context from retrieved chunks.
- [ ] Set up the Claude 3.5 Sonnet grounded chat endpoint.
- [ ] Design the prompt template implementing strict grounding boundaries, citation structures (page/section), and category classification output.
- [ ] Store user query logging in the `queries` table.

## Milestone 3: Consumer Mobile Web Experience
- [ ] Develop the mobile-first responsive layout (cream and ink styling).
- [ ] Build the claimed portal layout (branded header, grounded chat box, citation tooltips, warranty registration).
- [ ] Build the unclaimed portal layout (neutral Clueme branding, warning banner, catalog info, community Q&A mock).
- [ ] Build the manual lookup product search fallback interface.
- [ ] Implement browser `localStorage` wallet to save scanned products.
- [ ] Add the optional consumer registration and history sync routine.

## Milestone 4: Brand Dashboard & QR Code Batch Generator
- [ ] Design the self-serve brand registration form.
- [ ] Add admin manual approval flag validation.
- [ ] Create brand setup workspace (manage SKU list, upload manuals).
- [ ] Build the QR Batch Generator:
  - [ ] Batch size input and SKU selection form.
  - [ ] UUID generation and insertion to `product_instances`.
  - [ ] PNG/SVG QR code renderer pointing to `https://clueme.app/p/[uuid]`.
  - [ ] ZIP bundling utility for download.

## Milestone 5: Signal Intelligence Feed & Analytics
- [ ] Implement real-time Signal Feed UI on the brand dashboard.
- [ ] Add SKU, version, region, and time filtering controls.
- [ ] Build the Friction Map component grouping top 20 questions with "in manual" / "gap" tags.
- [ ] Build the Defect Radar UI with simple anomaly growth calculation (query flags triggered by volume > 3x the 7-day average).

## Milestone 6: Analytics, Deployment & Verification
- [ ] Integrate PostHog script tracking for analytics.
- [ ] Configure Vercel deployments and custom domain settings.
- [ ] Run full E2E manual scenarios and verify mobile browser responsiveness.
