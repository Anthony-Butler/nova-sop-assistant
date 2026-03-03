-- Nova SOP Assistant — Initial Schema
-- Run this in Supabase SQL Editor before first deployment

CREATE TABLE IF NOT EXISTS documents (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title         text NOT NULL,
  filename      text NOT NULL,
  content       text NOT NULL,
  file_type     text NOT NULL,
  file_url      text,
  category      text,
  created_at    timestamptz DEFAULT now(),
  search_vector tsvector
);

CREATE INDEX IF NOT EXISTS documents_search_idx ON documents USING GIN(search_vector);

-- Auto-update full-text search index on insert/update
CREATE OR REPLACE TRIGGER documents_fts_update
  BEFORE INSERT OR UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION
  tsvector_update_trigger(search_vector, 'pg_catalog.english', title, content);

-- (Optional) Disable RLS since this app uses service_role server-side only
-- ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
