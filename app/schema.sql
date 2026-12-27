-- EXAMPLE: replace with the tables for this project's data.
CREATE TABLE IF NOT EXISTS entry (
    day   date PRIMARY KEY,
    value double precision NOT NULL
);

CREATE TABLE IF NOT EXISTS item (
    id       serial PRIMARY KEY,
    name     text NOT NULL,
    position integer NOT NULL  -- the order that the user chose
);
