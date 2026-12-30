-- EXAMPLE: replace with made-up data for this project's tables, to look at the page with it.
-- Only for the temporary database. docs/technical/testing.md says how to add it.

INSERT INTO entry (day, value)
SELECT day, 50 + 50 * random()
FROM generate_series(current_date - 399, current_date, '1 day') AS day
ON CONFLICT DO NOTHING;

INSERT INTO item (id, name, position, done)
SELECT md5(name)::uuid, name, position, position = 2
FROM unnest(ARRAY[
    'Short',
    'Already done',
    'An item with a name that is so long that it does not fit in a single line of a phone'
]) WITH ORDINALITY AS item (name, position)
ON CONFLICT DO NOTHING;
