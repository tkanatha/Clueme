-- Clueme — seed data (Milestone 1)
-- Demo brands, SKUs, placeholder manuals, product instances, and sample queries.
-- Explicit UUIDs are pinned so QR /p/[uuid] links stay stable across re-seeds.
-- Run after schema.sql. Manuals here are placeholders (pending/<model>.pdf);
-- real PDFs are uploaded in Milestone 2a.

-- Brands (4 claimed, Norske unclaimed)
insert into brands (id, name, slug, email_domain, approved) values
  ('34d0eb31-1c63-410c-ad64-12544e0e2ff4','Brava','brava','brava.com', true),
  ('c9d82369-509d-413d-a0f6-992d04e1522f','Ferra','ferra','ferra.com', true),
  ('1de77524-8daa-4ea9-99df-f20484419973','Halden Home','halden','halden.com', true),
  ('6ef01e68-4b21-440f-a24a-db3cb22df486','Lumi','lumi','lumi.com', true),
  ('6ecf4702-4d3e-4b6f-817d-220afec8c1e5','Norske','norske','norske.com', false)
on conflict (id) do nothing;

-- SKUs (one per brand)
insert into skus (id, brand_id, name, model_number) values
  ('a21b7b3b-0601-4260-a664-7d6349f5580f','34d0eb31-1c63-410c-ad64-12544e0e2ff4','Crisp Air Fryer 5.5L','AF-55'),
  ('f3aa783c-fbb0-4dab-88ed-ccabe2d3c896','6ef01e68-4b21-440f-a24a-db3cb22df486','Bottle Warmer Pro','BWP-01'),
  ('e42e46fc-841a-44cf-b667-0deb0ca14c6c','1de77524-8daa-4ea9-99df-f20484419973','HX-7 Stand Mixer','HX-7'),
  ('792e4bdd-12d9-4b42-a82f-daba6b2fbf8e','c9d82369-509d-413d-a0f6-992d04e1522f','Macinato Coffee Grinder','MC-2'),
  ('6ca8c8f9-4c74-4c63-9275-c483688ddd57','6ecf4702-4d3e-4b6f-817d-220afec8c1e5','Termo Kettle 1.7L','TK-17')
on conflict (id) do nothing;

-- Placeholder manuals for CLAIMED brands only (real PDFs uploaded in Milestone 2a)
insert into manuals (id, sku_id, version, pdf_url) values
  ('7d108d71-57eb-4f32-8ecc-796dc1368896','e42e46fc-841a-44cf-b667-0deb0ca14c6c','2024.1','pending/HX-7.pdf'),
  ('5f585155-014d-4dbe-afb2-d967bd7ab149','a21b7b3b-0601-4260-a664-7d6349f5580f','2024.1','pending/AF-55.pdf'),
  ('9e55b039-c707-40da-a8ba-ce2e995fee57','f3aa783c-fbb0-4dab-88ed-ccabe2d3c896','2024.1','pending/BWP-01.pdf'),
  ('ae01ccb0-d4a1-4ce6-babe-e610181c916a','792e4bdd-12d9-4b42-a82f-daba6b2fbf8e','2024.1','pending/MC-2.pdf')
on conflict (id) do nothing;

-- Product instances (2 per claimed SKU; these resolve QR /p/[uuid] links).
-- Norske (unclaimed) intentionally has none yet — manual_id is now nullable so
-- an unclaimed instance can be added when the consumer portal is built.
insert into product_instances (id, sku_id, manual_id, serial_number) values
  ('29009bea-288f-4ecf-b912-8309894d77c2','a21b7b3b-0601-4260-a664-7d6349f5580f','5f585155-014d-4dbe-afb2-d967bd7ab149','SN-AF-55-1'),
  ('e30dc193-f5d1-4237-8804-51b0fbaa4414','a21b7b3b-0601-4260-a664-7d6349f5580f','5f585155-014d-4dbe-afb2-d967bd7ab149','SN-AF-55-2'),
  ('e1610f32-8021-48d7-82d0-997113ae0f2d','f3aa783c-fbb0-4dab-88ed-ccabe2d3c896','9e55b039-c707-40da-a8ba-ce2e995fee57','SN-BWP-01-1'),
  ('0dba459c-b457-47ae-99ae-f04a78a098f6','f3aa783c-fbb0-4dab-88ed-ccabe2d3c896','9e55b039-c707-40da-a8ba-ce2e995fee57','SN-BWP-01-2'),
  ('702436a5-fc93-41a3-b3bc-588c3b45b75f','e42e46fc-841a-44cf-b667-0deb0ca14c6c','7d108d71-57eb-4f32-8ecc-796dc1368896','SN-HX-7-1'),
  ('9657446a-fa36-4a32-9f96-768531943858','e42e46fc-841a-44cf-b667-0deb0ca14c6c','7d108d71-57eb-4f32-8ecc-796dc1368896','SN-HX-7-2'),
  ('125fbe03-a5c2-4619-83a8-cc7792f62778','792e4bdd-12d9-4b42-a82f-daba6b2fbf8e','ae01ccb0-d4a1-4ce6-babe-e610181c916a','SN-MC-2-1'),
  ('c668947e-d9e8-4051-8153-ef42e059e017','792e4bdd-12d9-4b42-a82f-daba6b2fbf8e','ae01ccb0-d4a1-4ce6-babe-e610181c916a','SN-MC-2-2')
on conflict (id) do nothing;

-- Sample "silent question" queries (from the prototype seed signals)
insert into queries (id, product_instance_id, query_text, response_text, category, resolved_status, anomaly_flag) values
  ('cb1e08f6-9bc4-495e-a050-367f38d684f1','29009bea-288f-4ecf-b912-8309894d77c2','Air fryer beeps 3 times during preheat - is that normal?','Three beeps signal the preheat cycle is complete and the basket is ready.','defect-signal','resolved', true),
  ('6c9d020e-fc47-4e9b-92de-bb7b2f80d348','e1610f32-8021-48d7-82d0-997113ae0f2d','Can I sterilize newborn bottles at the same temp as 6mo+?','Use the dedicated sterilize setting for all ages; the warming temperatures differ from sterilization.','safety','resolved', false),
  ('dda6d058-a839-45d6-bf64-99ade5851ab0','125fbe03-a5c2-4619-83a8-cc7792f62778','Coffee grounds too fine on setting 6 - should I recalibrate?','Setting 6 is a medium-fine grind; recalibrate using the burr adjustment dial if results drift.','usage','resolved', false),
  ('359aa498-105d-4a7d-aa7b-542cc7d4ce1d','29009bea-288f-4ecf-b912-8309894d77c2','Does the basket go in the dishwasher?','Yes, the non-stick basket and tray are top-rack dishwasher safe.','usage','resolved', false),
  ('f467d401-6192-411f-a994-c42ebdf8a9eb','702436a5-fc93-41a3-b3bc-588c3b45b75f','Grinding noise when bowl is full of dough','A grinding noise under heavy load can indicate the gear needs service; please contact Halden support.','defect-signal','escalated', true),
  ('eede3091-63af-4391-b4d3-8532626d45ad','125fbe03-a5c2-4619-83a8-cc7792f62778','How long should I expect burrs to last?','Stainless burrs are rated for roughly 500-700kg of beans under normal home use.','lifecycle','resolved', false),
  ('aa48440f-e88a-4cc0-9a6e-e4a533f1c1ea','702436a5-fc93-41a3-b3bc-588c3b45b75f','Mixer wobbles on speed 4 with full bowl','Place the mixer on a level surface and ensure the bowl is locked into both base tabs before mixing dense doughs.','usage','resolved', false),
  ('38ddb2d4-2042-40a4-9775-304fa1cd0e88','e1610f32-8021-48d7-82d0-997113ae0f2d','Temperature reads higher than display in the southeast US','A consistent offset between displayed and actual temperature should be reported to Lumi support.','defect-signal','escalated', true)
on conflict (id) do nothing;
