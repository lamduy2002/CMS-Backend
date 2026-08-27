import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, "..", "cms.sqlite"));

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    slug TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft', -- draft | published
    category_id INTEGER,
    author_id INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
  );
`);

// Seed admin user + sample data on first run
const userCount = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
if (userCount === 0) {
  const hash = bcrypt.hashSync("admin123", 10);
  const insertUser = db.prepare(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)"
  );
  const admin = insertUser.run("Admin", "admin@example.com", hash, "admin");

  const insertCat = db.prepare(
    "INSERT INTO categories (name, slug) VALUES (?, ?)"
  );
  const cat1 = insertCat.run("General", "general");
  const cat2 = insertCat.run("Tech", "tech");

  const insertPost = db.prepare(`
    INSERT INTO posts (title, slug, content, status, category_id, author_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertPost.run(
    "Welcome to the CMS",
    "welcome-to-the-cms",
    "This is your first post. Edit or delete it, then start writing!",
    "published",
    cat1.lastInsertRowid,
    admin.lastInsertRowid
  );
  insertPost.run(
    "Draft example",
    "draft-example",
    "This post is still a draft.",
    "draft",
    cat2.lastInsertRowid,
    admin.lastInsertRowid
  );

  console.log("Seeded database with admin@example.com / admin123");
}

export default db;
