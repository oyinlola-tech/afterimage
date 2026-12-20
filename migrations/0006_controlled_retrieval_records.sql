CREATE TABLE controlled_retrieval_records (
  organization_id uuid NOT NULL,
  project_id uuid NOT NULL,
  connector_id uuid NOT NULL,
  locator text NOT NULL,
  embedding real[] NOT NULL,
  PRIMARY KEY (organization_id, project_id, connector_id, locator),
  FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  FOREIGN KEY (organization_id, connector_id) REFERENCES connectors(organization_id, id)
);
ALTER TABLE controlled_retrieval_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE controlled_retrieval_records FORCE ROW LEVEL SECURITY;
CREATE POLICY controlled_retrieval_tenant ON controlled_retrieval_records
  USING (organization_id = nullif(current_setting('app.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = nullif(current_setting('app.organization_id', true), '')::uuid);
