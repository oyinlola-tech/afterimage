CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, slug text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'active', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), identity_subject text NOT NULL UNIQUE,
  email text, display_name text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE organization_members (
  organization_id uuid NOT NULL REFERENCES organizations(id), user_id uuid NOT NULL REFERENCES users(id),
  role text NOT NULL, status text NOT NULL DEFAULT 'active', invited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (organization_id, user_id)
);
CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id),
  name text NOT NULL, description text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id, id)
);
CREATE TABLE connectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), project_id uuid NOT NULL,
  name text NOT NULL, system_kind text NOT NULL, endpoint_ref text NOT NULL, capabilities jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'configured', secret_ref text, last_health_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id, id),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id)
);
CREATE TABLE sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), project_id uuid NOT NULL,
  connector_id uuid NOT NULL, external_id text NOT NULL, name text NOT NULL, source_type text NOT NULL DEFAULT 'document',
  content_hash text NOT NULL, status text NOT NULL DEFAULT 'active', metadata jsonb NOT NULL DEFAULT '{}',
  legal_hold boolean NOT NULL DEFAULT false, deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id, id), UNIQUE (organization_id, project_id, connector_id, external_id),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, connector_id) REFERENCES connectors(organization_id, id)
);
CREATE TABLE source_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, source_id uuid NOT NULL,
  version integer NOT NULL, content_hash text NOT NULL, metadata jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, source_id, version), FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id)
);
CREATE TABLE artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, project_id uuid NOT NULL, source_id uuid NOT NULL,
  connector_id uuid NOT NULL, kind text NOT NULL, locator text NOT NULL, status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id, id),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id),
  FOREIGN KEY (organization_id, connector_id) REFERENCES connectors(organization_id, id)
);
CREATE TABLE lineage_edges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, project_id uuid NOT NULL,
  source_id uuid NOT NULL, parent_artifact_id uuid, child_artifact_id uuid NOT NULL, relationship text NOT NULL DEFAULT 'derived_from',
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id, parent_artifact_id, child_artifact_id),
  CHECK (parent_artifact_id IS NULL OR parent_artifact_id <> child_artifact_id),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id),
  FOREIGN KEY (organization_id, child_artifact_id) REFERENCES artifacts(organization_id, id),
  FOREIGN KEY (organization_id, parent_artifact_id) REFERENCES artifacts(organization_id, id)
);
CREATE TABLE deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, project_id uuid NOT NULL, source_id uuid NOT NULL,
  requested_by uuid NOT NULL REFERENCES users(id), idempotency_key text NOT NULL, reason text NOT NULL,
  status text NOT NULL, scope jsonb NOT NULL, requested_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz,
  UNIQUE (organization_id, id), UNIQUE (organization_id, idempotency_key),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id)
);
CREATE TABLE tombstones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, project_id uuid NOT NULL, source_id uuid NOT NULL,
  deletion_request_id uuid NOT NULL, fingerprint_digest text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, id), UNIQUE (organization_id, source_id),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id),
  FOREIGN KEY (organization_id, deletion_request_id) REFERENCES deletion_requests(organization_id, id)
);
CREATE TABLE deletion_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, deletion_request_id uuid NOT NULL,
  execution_key text NOT NULL, scope_key text NOT NULL,
  connector_id uuid NOT NULL, artifact_id uuid, attempt_number integer NOT NULL, operation text NOT NULL,
  result text NOT NULL, error_class text, retry_state text NOT NULL, started_at timestamptz NOT NULL, completed_at timestamptz,
  FOREIGN KEY (organization_id, deletion_request_id) REFERENCES deletion_requests(organization_id, id),
  FOREIGN KEY (organization_id, connector_id) REFERENCES connectors(organization_id, id),
  FOREIGN KEY (organization_id, artifact_id) REFERENCES artifacts(organization_id, id),
  UNIQUE (organization_id, deletion_request_id, execution_key, scope_key)
);
CREATE TABLE verification_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, project_id uuid NOT NULL, source_id uuid NOT NULL,
  deletion_request_id uuid NOT NULL,
  status text NOT NULL, started_at timestamptz NOT NULL, completed_at timestamptz NOT NULL,
  UNIQUE (organization_id, id), FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id),
  FOREIGN KEY (organization_id, deletion_request_id) REFERENCES deletion_requests(organization_id, id)
);
CREATE TABLE verification_probes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, verification_run_id uuid NOT NULL,
  connector_id uuid, source_id uuid, artifact_id uuid, probe_type text NOT NULL, started_at timestamptz NOT NULL,
  completed_at timestamptz NOT NULL, FOREIGN KEY (organization_id, verification_run_id) REFERENCES verification_runs(organization_id, id),
  FOREIGN KEY (organization_id, connector_id) REFERENCES connectors(organization_id, id),
  FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id),
  FOREIGN KEY (organization_id, artifact_id) REFERENCES artifacts(organization_id, id),
  CHECK ((source_id IS NULL) <> (artifact_id IS NULL))
);
CREATE TABLE verification_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, probe_id uuid NOT NULL,
  outcome text NOT NULL, verdict text NOT NULL, confidence numeric, limitation text, observed_at timestamptz NOT NULL,
  UNIQUE (organization_id, probe_id),
  FOREIGN KEY (organization_id, probe_id) REFERENCES verification_probes(organization_id, id)
);
CREATE TABLE resurrection_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, project_id uuid NOT NULL,
  tombstone_id uuid NOT NULL, fingerprint_digest text NOT NULL, disposition text NOT NULL,
  detected_at timestamptz NOT NULL DEFAULT now(), resolved_at timestamptz,
  UNIQUE (organization_id, id), FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, tombstone_id) REFERENCES tombstones(organization_id, id)
);
CREATE TABLE evidence_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, deletion_request_id uuid NOT NULL,
  evidence_type text NOT NULL, object_ref text, digest text NOT NULL, metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY (organization_id, deletion_request_id) REFERENCES deletion_requests(organization_id, id)
);
CREATE TABLE deletion_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL, deletion_request_id uuid NOT NULL,
  version text NOT NULL, payload text NOT NULL, digest text NOT NULL, signature text NOT NULL, key_id text NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (organization_id, deletion_request_id) REFERENCES deletion_requests(organization_id, id)
);
CREATE TABLE audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id),
  actor_id uuid, action text NOT NULL, subject_id uuid NOT NULL, request_id text NOT NULL, metadata jsonb NOT NULL DEFAULT '{}',
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX projects_org_status_idx ON projects(organization_id, status);
CREATE INDEX connectors_org_project_idx ON connectors(organization_id, project_id);
CREATE INDEX sources_org_project_status_idx ON sources(organization_id, project_id, status);
CREATE INDEX artifacts_org_source_idx ON artifacts(organization_id, source_id);
CREATE INDEX artifacts_org_connector_idx ON artifacts(organization_id, connector_id);
CREATE INDEX lineage_parent_idx ON lineage_edges(organization_id, parent_artifact_id);
CREATE INDEX lineage_child_idx ON lineage_edges(organization_id, child_artifact_id);
CREATE INDEX deletion_status_idx ON deletion_requests(organization_id, status, requested_at DESC);
CREATE INDEX tombstone_fingerprint_idx ON tombstones(organization_id, fingerprint_digest);
CREATE INDEX attempt_request_idx ON deletion_attempts(organization_id, deletion_request_id, attempt_number);
CREATE INDEX verification_deletion_idx ON verification_runs(organization_id, deletion_request_id, started_at DESC);
CREATE INDEX receipt_deletion_idx ON deletion_receipts(organization_id, deletion_request_id, issued_at DESC);
CREATE INDEX resurrection_detected_idx ON resurrection_events(organization_id, detected_at DESC);
CREATE INDEX audit_subject_idx ON audit_events(organization_id, subject_id, occurred_at DESC);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE connectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE lineage_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE tombstones ENABLE ROW LEVEL SECURITY;
ALTER TABLE deletion_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_probes ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE resurrection_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE deletion_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_scope ON organizations
  USING (id = nullif(current_setting('app.organization_id', true), '')::uuid)
  WITH CHECK (id = nullif(current_setting('app.organization_id', true), '')::uuid);

CREATE POLICY organization_member_read ON organizations FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM organization_members
    WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = nullif(current_setting('app.user_id', true), '')::uuid
      AND organization_members.status = 'active'
  )
);

CREATE POLICY organization_membership_read_self ON organization_members FOR SELECT USING (
  user_id = nullif(current_setting('app.user_id', true), '')::uuid
);

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'organization_members', 'projects', 'connectors', 'sources', 'source_versions', 'artifacts', 'lineage_edges',
    'deletion_requests', 'tombstones', 'deletion_attempts', 'verification_runs',
    'verification_probes', 'verification_results', 'resurrection_events', 'evidence_records',
    'deletion_receipts', 'audit_events'
  ] LOOP
    EXECUTE format(
      'CREATE POLICY tenant_scope ON %I USING (organization_id = nullif(current_setting(''app.organization_id'', true), '''')::uuid) WITH CHECK (organization_id = nullif(current_setting(''app.organization_id'', true), '''')::uuid)',
      table_name
    );
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', table_name);
  END LOOP;
END $$;

ALTER TABLE organizations FORCE ROW LEVEL SECURITY;
CREATE FUNCTION reject_immutable_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'immutable security records cannot be changed';
END $$;
CREATE TRIGGER tombstones_are_immutable BEFORE UPDATE OR DELETE ON tombstones
  FOR EACH ROW EXECUTE FUNCTION reject_immutable_mutation();
CREATE TRIGGER audit_events_are_immutable BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION reject_immutable_mutation();
CREATE TRIGGER evidence_records_are_immutable BEFORE UPDATE OR DELETE ON evidence_records
  FOR EACH ROW EXECUTE FUNCTION reject_immutable_mutation();
