-- EXAMPLE: replace with the tables for this project's data.
CREATE TABLE IF NOT EXISTS entry (
    day   date PRIMARY KEY,
    value double precision NOT NULL
);

CREATE TABLE IF NOT EXISTS item (
    id       uuid PRIMARY KEY,  -- made by the page, to repeat a request
    name     text NOT NULL,
    position integer NOT NULL,  -- the order that the user chose
    done     boolean NOT NULL DEFAULT false
);
