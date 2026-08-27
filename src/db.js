import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "cms",
  waitForConnections: true,
  connectionLimit: 10,
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'editor',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) UNIQUE NOT NULL,
      slug VARCHAR(255) UNIQUE NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) UNIQUE NOT NULL,
      content TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'draft',
      category_id INT,
      author_id INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  const [[{ c }]] = await pool.query("SELECT COUNT(*) AS c FROM users");
  if (c === 0) {
    const hash = await bcrypt.hash("admin123", 10);
    const [adminResult] = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ["Admin", "admin@example.com", hash, "admin"]
    );
    const adminId = adminResult.insertId;

    const [cat1] = await pool.query(
      "INSERT INTO categories (name, slug) VALUES (?, ?)",
      ["General", "general"]
    );
    const [cat2] = await pool.query(
      "INSERT INTO categories (name, slug) VALUES (?, ?)",
      ["Tech", "tech"]
    );

    await pool.query(
      `INSERT INTO posts (title, slug, content, status, category_id, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "Welcome to the CMS",
        "welcome-to-the-cms",
        "This is your first post. Edit or delete it, then start writing!",
        "published",
        cat1.insertId,
        adminId,
      ]
    );
    await pool.query(
      `INSERT INTO posts (title, slug, content, status, category_id, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ["Draft example", "draft-example", "This post is still a draft.", "draft", cat2.insertId, adminId]
    );

    console.log("Seeded database with admin@example.com / admin123");
  }
}

await init();

export default pool;
