# Clueme Implementation Plan

This implementation plan details the technical architecture, data model, development milestones, and risks for **Clueme** (v1), a QR-activated consumer product support portal and brand intelligence dashboard.

---

## Technical Architecture

The architecture is designed to run on a modern serverless stack utilizing **Next.js (App Router)** hosted on **Vercel**, backed by **Supabase** for database, storage, authentication, and vector operations. Grounded AI queries are powered by **Anthropic's Claude API**.

```mermaid
graph TD
    subgraph Consumer Flow
        QR[Physical QR Code] -->|Scan| Router[Next.js App Router]
        Router -->|Fetch Instance| DB[(Supabase Postgres)]
        Router -->|Render Portal| WebApp[Consumer Web Portal]
        WebApp -->|User Query| RAG[Next.js Server Action / API]
        RAG -->|Generate Embeddings| Embedding[Embedding Service / Supabase Vector]
        Embedding -->|Vector Similarity| VectorDB[(pgvector Chunks)]
        VectorDB -->|Relevant Context| Context[Context Aggregator]
        Context -->|Prompt + Context| Claude[Claude 3.5 Sonnet / Haiku]
        Claude -->|Answer + Citations| WebApp
    end

    subgraph Brand Flow
        Dashboard[Brand Web Dashboard] -->|Upload PDF| Storage[Supabase Storage]
        Storage -->|Trigger Parser| Parser[Next.js PDF Parser]
        Parser -->|Chunk & Extract Page Num| VectorDB
        Dashboard -->|Generate QR Batch| QRGen[QR Zip Generator]
        QRGen -->|Insert Serialized Instances| DB
        QRGen -->|Download ZIP| BrandRep[Brand Representative]
    end
```

### 1. Vector Embeddings Choice
Since **Anthropic Claude** does not currently offer an embedding model, we will use **OpenAI's `text-embedding-3-small`** API to generate 1536-dimensional vector embeddings for manual chunks and consumer queries.

### 2. PDF Parsing & Citation Pipeline
* **Text-Based PDFs**: Processed server-side using `pdf-parse`. The text is split by page boundaries. 
* **Scanned/Image PDFs**: Pages are extracted as images using `pdfjs-dist` and processed using Claude 3.5 Sonnet's vision capabilities with a specific system prompt instructing it to return the exact OCR text for that page.
* **Chunking**: Text is chunked (approx 500-1000 characters) with page-number metadata preserved. For citations, we store the section heading (extracted via regex or Claude parsing) and page number alongside the chunk.

---

## Database Data Model

We will build the schema using PostgreSQL on Supabase.

```mermaid
erDiagram
    BRANDS ||--o{ SKUS : owns
    SKUS ||--o{ MANUALS : has
    MANUALS ||--o{ MANUAL_CHUNKS : contains
    SKUS ||--o{ PRODUCT_INSTANCES : instantiates
    MANUALS ||--o{ PRODUCT_INSTANCES : resolves_to
    PRODUCT_INSTANCES ||--o{ QUERIES : receives
    USERS ||--o{ CONSUMER_WALLETS : owns
    PRODUCT_INSTANCES ||--o{ CONSUMER_WALLETS : mapped_in
```

### SQL Schema Definition

```sql
-- 1. Brands Table
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    logo_url TEXT,
    email_domain TEXT NOT NULL, -- e.g., 'halden.com'
    approved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Brand Users Table (Manages brand membership/roles)
CREATE TABLE brand_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    brand_id UUID REFERENCES brands(id) ON DELETE CASCADE NOT NULL,
    role TEXT CHECK (role IN ('admin', 'viewer')) DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, brand_id)
);

-- 2. SKUs (Product Models)
CREATE TABLE skus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID REFERENCES brands(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,          -- e.g., 'HX-7 Stand Mixer'
    model_number TEXT NOT NULL,  -- e.g., 'HX-7'
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Manuals (Document versions linked to SKUs)
CREATE TABLE manuals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku_id UUID REFERENCES skus(id) ON DELETE CASCADE NOT NULL,
    version TEXT NOT NULL,       -- e.g., '2024.1'
    pdf_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Manual Chunks (For Vector Search)
CREATE TABLE manual_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    manual_id UUID REFERENCES manuals(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    page_number INT NOT NULL,
    section_title TEXT,
    embedding VECTOR(1536) NOT NULL, -- 1536 dimensions from OpenAI text-embedding-3-small
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Product Instances (Individual physical items tied to QR codes)
CREATE TABLE product_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- The unique token in the QR URL
    sku_id UUID REFERENCES skus(id) ON DELETE CASCADE NOT NULL,
    manual_id UUID REFERENCES manuals(id) NOT NULL, -- The manual version assigned at manufacturing
    serial_number TEXT,
    warranty_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Consumer Queries (Grounding logs and signal feeds)
CREATE TABLE queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_instance_id UUID REFERENCES product_instances(id) ON DELETE CASCADE NOT NULL,
    query_text TEXT NOT NULL,
    response_text TEXT NOT NULL,
    citations JSONB DEFAULT '[]'::jsonb, -- Array of {page: number, section: text}
    category TEXT CHECK (category IN ('defect-signal', 'safety', 'usage', 'lifecycle')),
    resolved_status TEXT CHECK (resolved_status IN ('resolved', 'escalated', 'abandoned')) DEFAULT 'resolved',
    anomaly_flag BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Consumer Wallets (For authenticated users to persist saved scans)
CREATE TABLE consumer_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    product_instance_id UUID REFERENCES product_instances(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, product_instance_id)
);

-- Indexing for performance
CREATE INDEX idx_manual_chunks_manual_id ON manual_chunks(manual_id);
CREATE INDEX idx_product_instances_sku_id ON product_instances(sku_id);
CREATE INDEX idx_queries_product_instance_id ON queries(product_instance_id);
```

---

## Sequenced Milestones

### Milestone 1: Database Schema & Vector Search Foundation
* Set up the Supabase PostgreSQL database schemas (tables, indices, foreign keys).
* Set up Supabase Storage buckets for PDFs and logo uploads.
* Initialize the vector similarity search function in Postgres (`match_chunks`).
* Seed initial brands and product instances for Halden, Brava, Lumi, Ferra, and Norske (as defined in [SPEC.md](file:///Users/TKK/Documents/personal%20projects/Clueme/SPEC.md)).

### Milestone 2a: PDF Ingestion & Embedding Pipeline
* Implement the Next.js API route/Server Action for brand manual PDF uploading and ingestion.
* Build the two-step PDF text extraction pipeline:
  1. Primary text extraction using server-side parsing (`pdf-parse`) with page number tracking.
  2. Fallback page-by-page OCR extraction using Claude 3.5 Sonnet's Vision API for scanned or image-based pages.
* Implement a text chunking utility (500–1000 characters) preserving page and section metadata.
* Integrate OpenAI `text-embedding-3-small` API to generate 1536-dimensional embeddings for all extracted chunks and save them in the `manual_chunks` table in Supabase.

### Milestone 2b: Vector Retrieval & Grounded AI Chat
* Implement vector similarity retrieval in Supabase (`match_chunks` PostgreSQL function for 1536-dimensional vectors).
* Create the context assembly logic that aggregates the most relevant chunks with section headers and page references.
* Implement the Next.js consumer chat API route or Server Action using Claude 3.5 Sonnet to execute grounded queries.
* Enforce prompt rules for citation tracking (outputting references to section and page numbers) and category tagging (classifying query logs into `defect-signal`, `safety`, `usage`, or `lifecycle`).

### Milestone 3: Consumer Mobile Web Experience
* Create the mobile-first landing layout based on the warm cream and ink color palette.
* Implement the two variant screens:
  * **Claimed Brand Portal**: Brand-specific header, manual-grounded AI chat with citation tooltips, warranty registration card.
  * **Unclaimed Brand Portal**: Neutral Clueme branding, warning banner, catalog info, and static community Q&A placeholders.
* Implement search fallback navigation for manual product lookup.
* Integrate `localStorage` wallet functionality to save scans.
* Build optional account creation flow and sync scanned items from `localStorage` on signup.

### Milestone 4: Brand Dashboard & QR Code Batch Generator
* Implement brand onboarding self-serve registration form.
* Create the admin review interface (simple UI or manual database switch) for approving brands.
* Build the brand setup dashboard where approved users configure their SKU catalog and upload manual PDFs.
* Implement the QR batch generator:
  1. Input: SKU, Version, Quantity.
  2. Process: Generate unique UUIDs, insert `product_instance` entries, render SVG/PNG QR codes referencing `https://clueme.app/p/[uuid]`.
  3. Output: Compile and download a `.zip` archive.

### Milestone 5: Signal Intelligence Feed & Analytics
* Build the real-time Signal Feed displaying incoming consumer questions.
* Implement filtering on the Signal Feed (by SKU, Version, Region, Time).
* Develop the **Friction Map** aggregating and counting query volume, categorizing the responses as "in manual" vs. "gap".
* Develop the **Defect Radar** dashboard UI:
  * Implement simple anomaly arithmetic (flag query logs when a SKU gets `defect-signal` tags at a volume > 3x the 7-day average).
  * Render trend lines and alerts.

### Milestone 6: Analytics, Deployment & Verification
* Integrate PostHog tracking for scanning events, search fallbacks, and user wallet conversions.
* Set up Vercel hosting config and domain routing.
* Perform E2E manual scenario tests using the seed data.

---

## Risks and Edge Cases

| Risk / Edge Case | Description | Mitigation Strategy |
| :--- | :--- | :--- |
| **PDF Extraction Failures** | Visually complex PDF manuals (e.g., dual columns, diagrams, warning boxes) can result in garbage text order, corrupting context. | Implement a strict chunk formatting heuristic. If layout detection shows overlapping text blocks, fall back to Claude Vision to extract content in visual logical reading order. |
| **AI Hallucinations / Safety** | The bot must not answer queries using general web knowledge (e.g., how to repair a gas valve) if the instruction is not in the brand's manual. | Enforce a strict "grounding guardrail" system prompt: *“If the answer cannot be found in the provided manual context, state that the manual does not contain this information and suggest escalating to brand support.”* |
| **Scraper Abuse / QR Draining** | Attackers could scrape the `/p/[uuid]` URL space or query the Claude API endpoints, inflating costs. | 1. Implement rate-limiting on query endpoints via Cloudflare/Vercel Middleware.<br>2. Add a simple captcha/verification if a single browser session performs more than 10 queries in 5 minutes. |
| **Offline Sync / Wallet Conflicts** | An anonymous user scans products on mobile browser, then creates an account on a desktop. | On login/signup, prompt the user if they wish to merge their anonymous local scan history with their permanent database wallet. |
| **Claude Vision Cost and Latency** | Relying on page-by-page Vision OCR for scanned PDF uploads during onboarding could trigger high API cost and timeout limits. | Parse PDFs asynchronously via background Vercel queues / Supabase Edge Functions rather than inside a blocking HTTP request, updating dashboard upload status in real-time. |
