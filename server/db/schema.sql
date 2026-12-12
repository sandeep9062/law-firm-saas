-- Target PostgreSQL schema for replacing the in-memory Store (src/store.ts).
-- Every tenant table carries firm_id; the data-access layer must always filter by it (consider Row Level Security).
CREATE TABLE firms (id uuid PRIMARY KEY, name text NOT NULL, address text, phone text, website text, created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE users (
  id uuid PRIMARY KEY, firm_id uuid NOT NULL REFERENCES firms(id), name text NOT NULL, email citext UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('Attorney','Paralegal','Admin')), status text NOT NULL CHECK (status IN ('Active','Invited','Disabled')),
  password_hash text, created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE sessions (token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at timestamptz NOT NULL, last_seen timestamptz NOT NULL);

CREATE TABLE cases (
  id text PRIMARY KEY, firm_id uuid NOT NULL REFERENCES firms(id), case_type text NOT NULL, status text NOT NULL, progress int NOT NULL,
  deadline date NOT NULL, assigned_to uuid REFERENCES users(id), approved_by uuid REFERENCES users(id), approved_at timestamptz,
  cover_letter text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX ON cases (firm_id, status);

-- Sensitive columns (date_of_birth, passport/A-numbers in extracted values) should use application-level encryption.
CREATE TABLE parties (case_id text NOT NULL REFERENCES cases(id) ON DELETE CASCADE, role text NOT NULL CHECK (role IN ('petitioner','beneficiary')),
  full_name text NOT NULL, date_of_birth bytea NOT NULL, country_of_birth text NOT NULL, email text, PRIMARY KEY (case_id, role));

CREATE TABLE documents (id uuid PRIMARY KEY, case_id text NOT NULL REFERENCES cases(id) ON DELETE CASCADE, name text NOT NULL, type text NOT NULL,
  status text NOT NULL, storage_key text, mime_type text, size_bytes bigint, uploaded_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE extracted_fields (id uuid PRIMARY KEY, document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE, label text NOT NULL, value bytea, confidence int NOT NULL);
CREATE TABLE form_fields (id text NOT NULL, case_id text NOT NULL REFERENCES cases(id) ON DELETE CASCADE, form_id text NOT NULL, label text NOT NULL, value bytea,
  confidence int NOT NULL, source text NOT NULL, edited boolean NOT NULL DEFAULT false, edited_by uuid REFERENCES users(id), edited_at timestamptz, PRIMARY KEY (case_id, form_id, id));
CREATE TABLE evidence_items (id text NOT NULL, case_id text NOT NULL REFERENCES cases(id) ON DELETE CASCADE, label text NOT NULL, required boolean NOT NULL,
  uploaded boolean NOT NULL DEFAULT false, document_id uuid REFERENCES documents(id), PRIMARY KEY (case_id, id));
CREATE TABLE review_checks (id text NOT NULL, case_id text NOT NULL REFERENCES cases(id) ON DELETE CASCADE, label text NOT NULL, required boolean NOT NULL,
  checked boolean NOT NULL DEFAULT false, checked_by uuid REFERENCES users(id), checked_at timestamptz, PRIMARY KEY (case_id, id));

-- Append-only audit trail. Store ids and field labels, never client values.
CREATE TABLE activity_log (id uuid PRIMARY KEY, firm_id uuid NOT NULL REFERENCES firms(id), case_id text REFERENCES cases(id), actor text NOT NULL,
  action text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE FUNCTION activity_log_immutable() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'activity_log is append-only'; END $$ LANGUAGE plpgsql;
CREATE TRIGGER activity_log_no_update BEFORE UPDATE OR DELETE ON activity_log FOR EACH ROW EXECUTE FUNCTION activity_log_immutable();

CREATE TABLE pilot_requests (id uuid PRIMARY KEY, name text, firm_name text, email text, cases_per_month text, received_at timestamptz NOT NULL DEFAULT now());
