CREATE TABLE IF NOT EXISTS tour_visits (
  visit TEXT PRIMARY KEY,
  browser TEXT NOT NULL,
  started INTEGER NOT NULL,
  revision INTEGER NOT NULL,
  played INTEGER NOT NULL,
  laps INTEGER NOT NULL,
  tests INTEGER NOT NULL,
  pauses INTEGER NOT NULL,
  swaps INTEGER NOT NULL,
  cars TEXT NOT NULL,
  worlds TEXT NOT NULL,
  sections TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS tour_started ON tour_visits(started);
