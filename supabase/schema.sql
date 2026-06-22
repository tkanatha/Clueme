-- Clueme — database schema (Milestone 1)
-- Snapshot of the schema applied to Supabase via MCP migrations.
-- Tables, grants, RLS, indexes, and the pgvector match_chunks function.
-- RLS is enabled with NO policies yet (policies arrive in Milestone 4 with auth);
-- until then, rows are reachable only via the service role.

-- Vector support for manual chunk embeddings.
create extension if not exists vector;

-- 1. Brands
create table brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  email_domain text not null,
  approved boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);
grant select, insert, update, delete on brands to anon, authenticated;
alter table brands enable row level security;

-- 2. Brand users (membership / roles)
create table brand_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  brand_id uuid not null references brands(id) on delete cascade,
  role text default 'admin' check (role in ('admin','viewer')),
  created_at timestamptz not null default timezone('utc', now()),
  unique(user_id, brand_id)
);
grant select, insert, update, delete on brand_users to anon, authenticated;
alter table brand_users enable row level security;

-- 3. SKUs (product models)
create table skus (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  name text not null,
  model_number text not null,
  image_url text,
  created_at timestamptz not null default timezone('utc', now())
);
grant select, insert, update, delete on skus to anon, authenticated;
alter table skus enable row level security;

-- 4. Manuals (document versions linked to SKUs)
create table manuals (
  id uuid primary key default gen_random_uuid(),
  sku_id uuid not null references skus(id) on delete cascade,
  version text not null,
  pdf_url text not null,
  created_at timestamptz not null default timezone('utc', now())
);
grant select, insert, update, delete on manuals to anon, authenticated;
alter table manuals enable row level security;

-- 5. Manual chunks (vector search)
create table manual_chunks (
  id uuid primary key default gen_random_uuid(),
  manual_id uuid not null references manuals(id) on delete cascade,
  content text not null,
  page_number int not null,
  section_title text,
  embedding vector(1536) not null,
  created_at timestamptz not null default timezone('utc', now())
);
grant select, insert, update, delete on manual_chunks to anon, authenticated;
alter table manual_chunks enable row level security;

-- 6. Product instances (physical items tied to QR codes)
-- manual_id is NULLABLE: unclaimed brands have no assigned manual but still
-- need a scannable instance for the "gap UX" demo.
create table product_instances (
  id uuid primary key default gen_random_uuid(),
  sku_id uuid not null references skus(id) on delete cascade,
  manual_id uuid references manuals(id),
  serial_number text,
  warranty_expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);
grant select, insert, update, delete on product_instances to anon, authenticated;
alter table product_instances enable row level security;

-- 7. Consumer queries (grounding logs / signal feed)
create table queries (
  id uuid primary key default gen_random_uuid(),
  product_instance_id uuid not null references product_instances(id) on delete cascade,
  query_text text not null,
  response_text text not null,
  citations jsonb default '[]'::jsonb,
  category text check (category in ('defect-signal','safety','usage','lifecycle')),
  resolved_status text default 'resolved' check (resolved_status in ('resolved','escalated','abandoned')),
  anomaly_flag boolean default false,
  created_at timestamptz not null default timezone('utc', now())
);
grant select, insert, update, delete on queries to anon, authenticated;
alter table queries enable row level security;

-- 8. Consumer wallets (authenticated users persist saved scans)
create table consumer_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_instance_id uuid not null references product_instances(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique(user_id, product_instance_id)
);
grant select, insert, update, delete on consumer_wallets to anon, authenticated;
alter table consumer_wallets enable row level security;

-- Performance indexes
create index idx_manual_chunks_manual_id on manual_chunks(manual_id);
create index idx_product_instances_sku_id on product_instances(sku_id);
create index idx_queries_product_instance_id on queries(product_instance_id);

-- Vector similarity search. filter_manual_id makes retrieval version-aware
-- (restrict to a single manual version). search_path is pinned for safety.
create or replace function match_chunks(
  query_embedding vector(1536),
  match_count int default 5,
  filter_manual_id uuid default null
)
returns table (
  id uuid,
  manual_id uuid,
  content text,
  page_number int,
  section_title text,
  similarity float
)
language sql
stable
set search_path = public, extensions
as $$
  select
    mc.id,
    mc.manual_id,
    mc.content,
    mc.page_number,
    mc.section_title,
    1 - (mc.embedding <=> query_embedding) as similarity
  from manual_chunks mc
  where filter_manual_id is null or mc.manual_id = filter_manual_id
  order by mc.embedding <=> query_embedding
  limit match_count;
$$;

-- Storage buckets (created via SQL since the MCP exposes no bucket tool).
insert into storage.buckets (id, name, public)
values ('pdfs', 'pdfs', false), ('logos', 'logos', true)
on conflict (id) do nothing;
