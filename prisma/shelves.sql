-- One-time change: files the 12 kept posts under six shelves.
-- Run once, after the add_ideas migration. All or nothing.
BEGIN;

INSERT INTO "Category" (slug, name, description, "updatedAt") VALUES
  ('places', 'Places', 'Barcelona, cities and travel', now()),
  ('food-training', 'Food, Coffee & Training', 'Cooking, coffee, gym, running and health', now()),
  ('software', 'Software Engineering', 'Web, product, fintech and craft', now()),
  ('space', 'Space & Curiosity', 'Space, science and odd pairs', now()),
  ('life', 'Life & Ideas', 'Life, philosophy and anything that fits nowhere else', now())
ON CONFLICT DO NOTHING;

UPDATE "Category" SET name = 'AI & Security', description = 'Artificial intelligence and security', "updatedAt" = now() WHERE slug = 'ai';

UPDATE "Post" SET "categoryId" = (SELECT id FROM "Category" WHERE slug = 'ai') WHERE id IN (200, 214, 218, 225, 235, 238, 239, 240);
UPDATE "Post" SET "categoryId" = (SELECT id FROM "Category" WHERE slug = 'software') WHERE id IN (224, 228, 231);
UPDATE "Post" SET "categoryId" = (SELECT id FROM "Category" WHERE slug = 'space') WHERE id = 230;

-- Only the old categories, and only if nothing is left in them
DELETE FROM "Category" c
WHERE c.slug IN ('cybersecurity', 'transportation', 'web-dev', 'mobile', 'sustainability-tech')
  AND NOT EXISTS (SELECT 1 FROM "Post" p WHERE p."categoryId" = c.id);

COMMIT;
