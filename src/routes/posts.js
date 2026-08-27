import { Router } from "express";
import db from "../db.js";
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
router.get("/", (req, res) => {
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

  const posts = db.prepare(query).all(...params);
  res.json(posts);
});

router.get("/:id", (req, res) => {
  const post = db.prepare(selectAll + " WHERE posts.id = ?").get(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

router.post("/", requireAuth, (req, res) => {
  const { title, content, status, category_id } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  const slug = slugify(title) + "-" + Date.now().toString(36);
  const result = db
    .prepare(
      `INSERT INTO posts (title, slug, content, status, category_id, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(title, slug, content || "", status || "draft", category_id || null, req.user.id);

  const post = db.prepare(selectAll + " WHERE posts.id = ?").get(result.lastInsertRowid);
  res.status(201).json(post);
});

router.put("/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM posts WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Post not found" });

  const { title, content, status, category_id } = req.body;
  db.prepare(
    `UPDATE posts SET
      title = ?,
      content = ?,
      status = ?,
      category_id = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    title ?? existing.title,
    content ?? existing.content,
    status ?? existing.status,
    category_id ?? existing.category_id,
    req.params.id
  );

  const post = db.prepare(selectAll + " WHERE posts.id = ?").get(req.params.id);
  res.json(post);
});

router.delete("/:id", requireAuth, (req, res) => {
  db.prepare("DELETE FROM posts WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

export default router;
