# CMS Backend

Simple REST API for a mock CMS: auth (JWT), posts, categories.
Node.js + Express + SQLite (better-sqlite3, no separate DB server needed).

## Setup

```bash
npm install
cp .env.example .env
npm run dev   # or: npm start
```

Server runs at `http://localhost:4000`. Database file `cms.sqlite` is created
automatically on first run and seeded with:

- Admin login: `admin@example.com` / `admin123`
- 2 sample categories, 2 sample posts

## API

| Method | Endpoint                | Auth | Description                     |
|--------|--------------------------|------|----------------------------------|
| POST   | /api/auth/login          | -    | Login, returns JWT + user        |
| GET    | /api/auth/me             | -    | Get current user from token      |
| GET    | /api/posts                | -    | List posts (?status,?category,?search) |
| GET    | /api/posts/:id            | -    | Get one post                     |
| POST   | /api/posts                | ✅   | Create post                      |
| PUT    | /api/posts/:id            | ✅   | Update post                      |
| DELETE | /api/posts/:id            | ✅   | Delete post                      |
| GET    | /api/categories           | -    | List categories                  |
| POST   | /api/categories           | ✅   | Create category                  |
| DELETE | /api/categories/:id       | ✅   | Delete category                  |

Send JWT as `Authorization: Bearer <token>` for protected routes.
