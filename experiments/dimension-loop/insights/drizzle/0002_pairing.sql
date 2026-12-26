CREATE TABLE IF NOT EXISTS phone_links (
  id TEXT PRIMARY KEY,
  desk_key TEXT NOT NULL,
  invite TEXT,
  pad_key TEXT,
  epoch TEXT,
  desk TEXT,
  pad TEXT,
  desk_at INTEGER NOT NULL DEFAULT 0,
  pad_at INTEGER NOT NULL DEFAULT 0,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS phone_expiry ON phone_links(expires);
