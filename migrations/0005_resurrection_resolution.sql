ALTER TABLE resurrection_events ADD COLUMN resolution text;

ALTER TABLE resurrection_events ADD CONSTRAINT resurrection_resolution_valid
  CHECK (resolution IS NULL OR resolution IN ('confirmed_blocked', 'removed_externally', 'false_positive', 'accepted_risk'));
