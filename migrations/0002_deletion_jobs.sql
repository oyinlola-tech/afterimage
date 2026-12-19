ALTER TABLE deletion_attempts
  ADD CONSTRAINT deletion_attempts_organization_id_unique UNIQUE (organization_id, id);

CREATE TABLE deletion_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL,
  deletion_request_id uuid NOT NULL,
  attempt_id uuid NOT NULL,
  execution_key text NOT NULL,
  attempt_number integer NOT NULL,
  claim_count integer NOT NULL DEFAULT 0,
  connector_id uuid NOT NULL,
  artifact jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  started_at timestamptz,
  completed_at timestamptz,
  UNIQUE (organization_id, id),
  UNIQUE (organization_id, attempt_id),
  FOREIGN KEY (organization_id, deletion_request_id)
    REFERENCES deletion_requests(organization_id, id),
  FOREIGN KEY (organization_id, attempt_id)
    REFERENCES deletion_attempts(organization_id, id),
  FOREIGN KEY (organization_id, connector_id)
    REFERENCES connectors(organization_id, id)
);
ALTER TABLE deletion_attempts ALTER COLUMN started_at DROP NOT NULL;
CREATE INDEX deletion_jobs_claim_idx ON deletion_jobs(organization_id, status, created_at);
ALTER TABLE deletion_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE deletion_jobs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON deletion_jobs
  USING (organization_id = nullif(current_setting('app.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = nullif(current_setting('app.organization_id', true), '')::uuid);
