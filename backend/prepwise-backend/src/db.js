import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(process.env.DB_FILE || 'prepwise.db')
db.exec('PRAGMA journal_mode = WAL')
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  role TEXT NOT NULL,
  level TEXT NOT NULL,
  score REAL NOT NULL,
  answers TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`)
export default db