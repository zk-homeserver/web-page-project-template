CREATE TABLE IF NOT EXISTS import_run (
    id          serial PRIMARY KEY,
    status      text NOT NULL DEFAULT 'running',  -- running, done or failed
    progress    smallint NOT NULL DEFAULT 0,      -- percentage of the files read
    row_count   bigint NOT NULL DEFAULT 0,
    message     text,
    started_at  timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz
);

-- Only one import can run at a time.
CREATE UNIQUE INDEX IF NOT EXISTS import_run_running ON import_run (status) WHERE status = 'running';

-- EXAMPLE: replace with the tables for this project's data.
CREATE TABLE IF NOT EXISTS entry (
    day   date PRIMARY KEY,
    value double precision NOT NULL
);
