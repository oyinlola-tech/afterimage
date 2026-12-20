UPDATE connectors
SET capabilities = '[]'::jsonb
WHERE jsonb_typeof(capabilities) <> 'array';

ALTER TABLE connectors
  ALTER COLUMN capabilities SET DEFAULT '[]'::jsonb;
