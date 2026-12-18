import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

export const pool = new pg.Pool({
  connectionString: url,
  max: 10,
  ssl: /railway\.internal|localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false },
});

export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const res = await pool.query(text, params);
  return res.rows as T[];
}

export async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS developers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      key_hash TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS games (
      id TEXT PRIMARY KEY,
      developer_id TEXT NOT NULL REFERENCES developers(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      how_to_play TEXT NOT NULL DEFAULT '',
      genre TEXT NOT NULL,
      controls TEXT[] NOT NULL DEFAULT '{}',
      minutes INT NOT NULL DEFAULT 5,
      multiplayer TEXT NOT NULL DEFAULT 'solo',
      saves BOOLEAN NOT NULL DEFAULT false,
      made_with TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'preview',
      review_note TEXT NOT NULL DEFAULT '',
      current_version INT NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS versions (
      game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      n INT NOT NULL,
      files JSONB NOT NULL,
      total_bytes INT NOT NULL,
      report JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (game_id, n)
    );
    CREATE TABLE IF NOT EXISTS events (
      id BIGSERIAL PRIMARY KEY,
      game_id TEXT NOT NULL,
      session TEXT NOT NULL,
      type TEXT NOT NULL,
      value DOUBLE PRECISION,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS events_game_idx ON events (game_id, created_at);
    ALTER TABLE games ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'creator';
    ALTER TABLE games ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT false;
    ALTER TABLE games ADD COLUMN IF NOT EXISTS embed_url TEXT;
    ALTER TABLE games ADD COLUMN IF NOT EXISTS thumb_url TEXT;
    ALTER TABLE events ADD COLUMN IF NOT EXISTS player TEXT;
    CREATE INDEX IF NOT EXISTS events_type_idx ON events (type, created_at);
    CREATE TABLE IF NOT EXISTS votes (
      game_id TEXT NOT NULL,
      voter TEXT NOT NULL,
      value SMALLINT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (game_id, voter)
    );
    CREATE TABLE IF NOT EXISTS messages (
      id BIGSERIAL PRIMARY KEY,
      topic TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      body TEXT NOT NULL,
      handled BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    ALTER TABLE events ADD COLUMN IF NOT EXISTS pid TEXT;
    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      advertiser TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      start_at TIMESTAMPTZ NOT NULL,
      end_at TIMESTAMPTZ NOT NULL,
      headline TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT '',
      click_url TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      image_mobile_url TEXT NOT NULL DEFAULT '',
      logo_url TEXT NOT NULL DEFAULT '',
      brand_color TEXT NOT NULL DEFAULT '',
      game_id TEXT,
      exclusive BOOLEAN NOT NULL DEFAULT false,
      slug TEXT UNIQUE,
      prize TEXT NOT NULL DEFAULT '',
      rules TEXT NOT NULL DEFAULT '',
      winners INT NOT NULL DEFAULT 3,
      booked_cents BIGINT NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      report_token TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS campaign_stats (
      campaign_id TEXT NOT NULL,
      day DATE NOT NULL,
      placement TEXT NOT NULL,
      impressions INT NOT NULL DEFAULT 0,
      clicks INT NOT NULL DEFAULT 0,
      PRIMARY KEY (campaign_id, day, placement)
    );
    CREATE TABLE IF NOT EXISTS tournament_entries (
      campaign_id TEXT NOT NULL,
      pid TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (campaign_id, pid)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS tournament_entries_name ON tournament_entries (campaign_id, lower(name));
    CREATE INDEX IF NOT EXISTS events_pid_idx ON events (game_id, pid, created_at) WHERE pid IS NOT NULL;
    CREATE TABLE IF NOT EXISTS uploads (
      token TEXT PRIMARY KEY,
      developer_id TEXT,
      zip_key TEXT,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT false
    );
  `);
}
