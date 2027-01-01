-- Test s prijatelji, 29. 12. 2026: the clicks in the menus (only of a tester who said yes to them). It only adds a table and its index;
-- what is there stays as it is. Before the new worker.js; once (again does nothing): wrangler d1 execute <base> --file migracija-2.sql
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
