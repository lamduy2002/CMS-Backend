import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const selectAll = `
  SELECT posts.*, categories.name AS category_name, users.name AS author_name
  FROM posts
  LEFT JOIN categories ON posts.category_id = categories.id
  LEFT JOIN users ON posts.author_id = users.id
`;

// GET /api/posts?status=published&category=tech&search=hello
router.get("/", async (req, res) => {
  const { status, category, search } = req.query;
  let query = selectAll + " WHERE 1=1";
  const params = [];

  if (status) {
    query += " AND posts.status = ?";
    params.push(status);
  }
  if (category) {
    query += " AND categories.slug = ?";
    params.push(category);
  }
  if (search) {
    query += " AND (posts.title LIKE ? OR posts.content LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  query += " ORDER BY posts.created_at DESC";

  const [posts] = await pool.query(query, params);
  res.json(posts);
});

router.get("/:id", async (req, res) => {
  const [rows] = await pool.query(selectAll + " WHERE posts.id = ?", [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: "Post not found" });
  res.json(rows[0]);
});

router.post("/", requireAuth, async (req, res) => {
  const { title, content, status, category_id } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  const slug = slugify(title) + "-" + Date.now().toString(36);
  const [result] = await pool.query(
    `INSERT INTO posts (title, slug, content, status, category_id, author_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, slug, content || "", status || "draft", category_id || null, req.user.id]
  );

  const [rows] = await pool.query(selectAll + " WHERE posts.id = ?", [result.insertId]);
  res.status(201).json(rows[0]);
});

router.put("/:id", requireAuth, async (req, res) => {
  const [existingRows] = await pool.query("SELECT * FROM posts WHERE id = ?", [
    req.params.id,
  ]);
  const existing = existingRows[0];
  if (!existing) return res.status(404).json({ error: "Post not found" });

  const { title, content, status, category_id } = req.body;
  await pool.query(
    `UPDATE posts SET title = ?, content = ?, status = ?, category_id = ? WHERE id = ?`,
    [
      title ?? existing.title,
      content ?? existing.content,
      status ?? existing.status,
      category_id ?? existing.category_id,
      req.params.id,
    ]
  );

  const [rows] = await pool.query(selectAll + " WHERE posts.id = ?", [req.params.id]);
  res.json(rows[0]);
});

router.delete("/:id", requireAuth, async (req, res) => {
  await pool.query("DELETE FROM posts WHERE id = ?", [req.params.id]);
  res.status(204).end();
});

export default router;
