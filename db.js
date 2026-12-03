'use strict';
// SQLite database + schema. The .db file is created next to this file
// on first run (it is git-ignored).
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// Database location. DB_PATH lets the host point the database at durable
// storage (e.g. a Render persistent disk at /data/backspace.db). When
// DB_PATH names a new location that has no database yet, copy the existing
// local database there first so accounts and content carry over instead of
// starting fresh.
const dbPath = process.env.DB_PATH || path.join(__dirname, 'backspace.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const legacyDbPath = path.join(__dirname, 'backspace.db');
if (path.resolve(dbPath) !== path.resolve(legacyDbPath) && !fs.existsSync(dbPath) && fs.existsSync(legacyDbPath)) {
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(legacyDbPath + suffix)) fs.copyFileSync(legacyDbPath + suffix, dbPath + suffix);
  }
  console.log(`Copied existing database to ${dbPath}`);
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  theme_color TEXT NOT NULL DEFAULT 'blue',
  song_title TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS friends (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  UNIQUE(user_id, friend_id)
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(post_id, user_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bulletins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(sender_id, receiver_id);
`);


db.exec(`
  CREATE TABLE IF NOT EXISTS tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    audio_data BLOB NOT NULL,
    audio_mime TEXT NOT NULL,
    is_mix INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const postCols = db.prepare("PRAGMA table_info(posts)").all().map(c => c.name);
if (!postCols.includes('track_id')) {
  db.exec('ALTER TABLE posts ADD COLUMN track_id INTEGER REFERENCES tracks(id)');
}

try { db.exec("ALTER TABLE users ADD COLUMN song_url TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already exists */ }
try { db.exec("ALTER TABLE users ADD COLUMN bg_url TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already exists */ }
try { db.exec("ALTER TABLE posts ADD COLUMN image TEXT"); } catch (e) { /* already exists */ }
try { db.exec("ALTER TABLE users ADD COLUMN avatar_path TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already exists */ }
// v2: pictures live IN the database, not in an uploads folder. On hosts with
// an ephemeral filesystem (Render free tier) loose files vanish on every
// restart/redeploy; the database is the one place pictures can survive
// alongside the accounts themselves.
try { db.exec("ALTER TABLE users ADD COLUMN avatar_data BLOB"); } catch (e) { /* already exists */ }
try { db.exec("ALTER TABLE users ADD COLUMN avatar_mime TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already exists */ }
try { db.exec("ALTER TABLE posts ADD COLUMN image_data BLOB"); } catch (e) { /* already exists */ }
try { db.exec("ALTER TABLE posts ADD COLUMN image_mime TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already exists */ }
module.exports = db;
