-- Test s prijatelji: the counter's tables (Cloudflare D1, SQLite). Times in ms since 1970 (UTC), the server's clock.
CREATE TABLE IF NOT EXISTS seje (
  id TEXT PRIMARY KEY,          -- the client's random id of one visit (no link to a person or device)
  koda TEXT NOT NULL,           -- the tester's code (T1 .. T30)
  zacetek INTEGER NOT NULL,     -- the first event of the visit
  zadnji INTEGER NOT NULL,      -- the last event (start, beat every minute while the game is seen, end)
  naprava TEXT, os TEXT, brskalnik TEXT, zig TEXT,
  s_proga INTEGER NOT NULL DEFAULT 0,   -- seconds seen on a track (a race on), in the menus, in the garage (garaza.html)
  s_meni INTEGER NOT NULL DEFAULT 0,
  s_garaza INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS seje_koda ON seje (koda, zacetek);
CREATE TABLE IF NOT EXISTS dirke (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  seja TEXT NOT NULL, koda TEXT NOT NULL,
  cas INTEGER NOT NULL,         -- when the race ended (the server's clock)
  proga TEXT, nacin TEXT, vreme TEXT,
  avto TEXT,                    -- the car's name in the game (12. 11.)
  trajanje REAL,                -- seconds from the start of the race to its end
  izid TEXT,                    -- cilj | odstop | zapustil
  mesto INTEGER                 -- the place; null where it has no meaning (police, time trial, fun modes) or is not known
);
CREATE INDEX IF NOT EXISTS dirke_koda ON dirke (koda, cas);
-- the clicks in the menus (29. 12. 2026; the same as migracija-2.sql)
CREATE TABLE IF NOT EXISTS kliki (
  seja TEXT NOT NULL,           -- the visit (seje.id)
  n INTEGER NOT NULL,           -- the click's number in the visit, 1 .. 600: a packet sent twice counts once
  koda TEXT NOT NULL,           -- the tester's code
  cas INTEGER NOT NULL,         -- when the packet came (the server's clock)
  sekunda INTEGER NOT NULL,     -- seconds since the visit's start
  zaslon TEXT NOT NULL,         -- the screen (title, track, car, pause, garaza ...)
  gumb TEXT NOT NULL,           -- the button's fixed name (act:start, track:jezero, set:quality=high, #btn-pause ...), never a text
  PRIMARY KEY (seja, n)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS kliki_cas ON kliki (cas);
