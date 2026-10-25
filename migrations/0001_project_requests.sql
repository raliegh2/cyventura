CREATE TABLE IF NOT EXISTS project_requests (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  service TEXT NOT NULL CHECK (service IN ('web-app','local-system','mobile-app','automation','other')),
  project_name TEXT NOT NULL,
  description TEXT NOT NULL,
  timeline TEXT NOT NULL,
  budget TEXT NOT NULL DEFAULT '',
  contact_name TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewing','closed')),
  is_test INTEGER NOT NULL DEFAULT 0 CHECK (is_test IN (0,1))
);
CREATE INDEX IF NOT EXISTS requests_inbox ON project_requests(is_test,status,created_at DESC);
