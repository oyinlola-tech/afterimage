CREATE INDEX verification_project_started_idx
  ON verification_runs (organization_id, project_id, started_at DESC, id DESC);
