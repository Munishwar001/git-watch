import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const file = process.env.DB_PATH || './data/git-watch.db';
mkdirSync(dirname(file), { recursive: true });

export const db = new DatabaseSync(file);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS links (
    username   TEXT PRIMARY KEY COLLATE NOCASE,
    token_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS visits (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT NOT NULL COLLATE NOCASE,
    ts           INTEGER NOT NULL,
    kind         TEXT NOT NULL,          -- 'view' (badge loaded) | 'click' (tracked link opened)
    visitor_hash TEXT NOT NULL,
    country      TEXT,
    referrer     TEXT,
    device       TEXT NOT NULL,
    is_bot       INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS visits_user_ts ON visits (username, ts);
`);

const q = {
  getLink: db.prepare('SELECT * FROM links WHERE username = ?'),
  addLink: db.prepare('INSERT INTO links (username, token_hash, created_at) VALUES (?, ?, ?)'),
  addVisit: db.prepare(`INSERT INTO visits (username, ts, kind, visitor_hash, country, referrer, device, is_bot)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`),
  count: db.prepare('SELECT COUNT(*) AS n FROM visits WHERE username = ? AND kind = ? AND is_bot = 0'),
  unique: db.prepare('SELECT COUNT(DISTINCT visitor_hash) AS n FROM visits WHERE username = ? AND is_bot = 0'),
  daily: db.prepare(`SELECT date(ts / 1000, 'unixepoch') AS day, COUNT(*) AS n
                     FROM visits WHERE username = ? AND is_bot = 0 AND ts >= ?
                     GROUP BY day ORDER BY day`),
  top: (col) => db.prepare(`SELECT COALESCE(${col}, 'unknown') AS key, COUNT(*) AS n
                            FROM visits WHERE username = ? AND is_bot = 0
                            GROUP BY key ORDER BY n DESC LIMIT 10`),
  recent: db.prepare(`SELECT ts, kind, country, referrer, device FROM visits
                      WHERE username = ? AND is_bot = 0 ORDER BY id DESC LIMIT 50`),
};
const topCountry = q.top('country'), topReferrer = q.top('referrer'), topDevice = q.top('device');

export const getLink = (u) => q.getLink.get(u);
export const addLink = (u, tokenHash) => q.addLink.run(u, tokenHash, Date.now());
export const addVisit = (v) => q.addVisit.run(v.username, Date.now(), v.kind, v.visitorHash, v.country, v.referrer, v.device, v.isBot ? 1 : 0);
export const viewCount = (u) => q.count.get(u, 'view').n;

export function stats(u) {
  const since = Date.now() - 30 * 86400000;
  return {
    username: u,
    views: viewCount(u),
    clicks: q.count.get(u, 'click').n,
    uniqueVisitors: q.unique.get(u).n,
    daily: q.daily.all(u, since),
    countries: topCountry.all(u),
    referrers: topReferrer.all(u),
    devices: topDevice.all(u),
    recent: q.recent.all(u),
  };
}
