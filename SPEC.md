# Clueme Specification
# Clueme — v1 Specification

## What we're building
Clueme is a QR-code-activated portal that connects physical consumer products
to their owners. Consumers scan a QR code on a product they own and reach a
mobile-first web app. They can ask any question about the product and receive
an AI answer grounded in the brand's official manual (version-aware, with
source citations). Brands receive a "Signal Intelligence" dashboard showing
every question their customers asked, ranked by volume, tagged by type, with
basic defect-signal detection.

## v1 Scope (locked — do not add features beyond this list)

### Consumer side (mobile-first responsive web app, no native mobile)
1. Scan QR or search by brand/product name
2. Product page — two variants:
   - Claimed brand: branded portal, manual-grounded AI chat, version-aware,
     warranty status if registered
   - Unclaimed brand: neutral Clueme-branded, catalog info + community Q&A
     placeholder, banner saying brand hasn't claimed
3. Grounded AI chat: natural language input, AI answers from uploaded manual
   only (when claimed), with source citation. When unclaimed, shows
   informational fallback.
4. Light user wallet: save products you've scanned. Optional account.

### Brand side (web dashboard)
1. Onboarding/claim flow: brand reps prove brand ownership, upload manuals
   (PDFs with version metadata), confirm product list
2. Signal Feed: real-time list of questions consumers asked. Filterable by
   SKU, version, region, time.
3. Defect Radar: mocked visual anomaly display (not real ML for v1)
4. Friction Map: top 20 questions by SKU, ranked by volume, tagged "in
   manual" / "gap"
5. Basic resolution status: did AI resolve? Did user escalate?

### Explicitly NOT in v1
- Native mobile apps (iOS/Android stores)
- Cross-brand consumer wallet as primary feature
- Affiliate revenue, premium consumer tier, marketplace
- Multi-language (English only for v1)
- Integrations with Zendesk/Gorgias/Intercom
- Real anomaly detection algorithm (mocked visually only)
- Real-time auto-scraping of brand catalogs (manual seed data for v1)
- Community Q&A as live feature (placeholder UI only)

## Tech stack (locked)
- Frontend: Next.js 14+ (App Router) + Tailwind CSS
- Database/Auth/Storage: Supabase
- AI: Anthropic Claude API (chat + grounded answers)
- Embeddings: OpenAI text-embedding-3-small (1536 dimensions)
- Vector store: Supabase pgvector
- Hosting: Vercel
- Analytics: PostHog (free tier)
- QR generation: server-side, each QR is a unique product instance ID

## Design language
- Background: warm cream #F4EFE6
- Ink: deep brown-black #1A1612
- Signal/alert accent: burnt sienna #C8451B
- Resolved/positive: deep moss green #3D5A3D
- Subtle accent: warm gold #A87C3D
- Display font: Instrument Serif (Google Fonts, free)
- Body font: IBM Plex Sans (Google Fonts, free)
- Mono font: IBM Plex Mono
- Feel: editorial, warm, confident — not typical SaaS dashboard

## Seed brands for v1 demo data
(fictional, used to populate the dashboard with realistic data)
- Halden Home — premium small appliances (claimed)
- Brava — mid-tier kitchen (claimed)
- Lumi — baby appliances sub-brand (claimed)
- Ferra — Italian small appliances (claimed)
- Norske — Scandinavian-inspired (unclaimed — demo of the gap UX)

## Seed products
- Halden HX-7 Stand Mixer
- Brava Crisp Air Fryer 5.5L
- Lumi Bottle Warmer Pro
- Ferra Macinato Coffee Grinder
- Norske Termo Kettle (unclaimed brand)

## Success criteria for v1
- A brand can onboard, upload a manual PDF, see their products listed
- A consumer can scan a QR (or open a short link) and reach the product page
- The consumer can ask a question and receive an answer grounded in the
  uploaded manual with a citation
- The brand can log into the dashboard and see questions appearing in the
  Signal Feed
- All flows work on mobile Safari and mobile Chrome
- Deployed live on a real URL (Vercel + custom domain)

## What v1 is NOT optimized for
- Production-grade security beyond Supabase defaults
- Scale beyond ~1000 concurrent users
- Multi-region deployment
- Comprehensive testing (basic happy-path tests only)
- Accessibility beyond reasonable defaults

## Pilot context (background, not features)
The product will be sold via paid 90-day pilots ($5K–$10K) to mid-tier
small-appliance manufacturers ($10M–$200M revenue). The buyer is VP CX or
Head of Brand at the manufacturer. The pitch is "your customers are silently
asking real questions about your product every day — you don't hear any of
them; we do."