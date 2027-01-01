-- Test s prijatelji: everything of ONE tester deleted (clicks, races, visits), e.g. when a tester asks for it. A copy with T0 changed to the
-- tester's code (T0 is nobody's), after migracija-2.sql: wrangler d1 execute <base> --file <the copy>. The code itself: out of the secret KODE
DELETE FROM kliki WHERE koda = 'T0';
DELETE FROM dirke WHERE koda = 'T0';
DELETE FROM seje WHERE koda = 'T0';
