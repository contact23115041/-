import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('expense.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL, -- 'admin', 'executive'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    user_id INTEGER, -- The person who incurred the expense
    proxy_user_id INTEGER, -- The person who filed it (if different)
    date TEXT,
    amount REAL,
    vendor TEXT,
    tax_id TEXT,
    category TEXT,
    invoice_number TEXT,
    image_url TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'approved'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (proxy_user_id) REFERENCES users(id)
  );
`);

// Seed initial data if empty
const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get() as { count: number };
if (projectCount.count === 0) {
  db.prepare('INSERT INTO projects (name, code) VALUES (?, ?)').run('Samsung Galaxy Launch', 'P2023_SAM_01');
  db.prepare('INSERT INTO projects (name, code) VALUES (?, ?)').run('Nike Marathon Event', 'P2023_NKE_02');
  db.prepare('INSERT INTO projects (name, code) VALUES (?, ?)').run('Internal Operations', 'INTERNAL_OPS');
}

const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (userCount.count === 0) {
  db.prepare('INSERT INTO users (name, role) VALUES (?, ?)').run('Admin Manager', 'admin');
  db.prepare('INSERT INTO users (name, role) VALUES (?, ?)').run('Director Wang', 'executive');
  db.prepare('INSERT INTO users (name, role) VALUES (?, ?)').run('CEO Chen', 'executive');
}

export default db;
