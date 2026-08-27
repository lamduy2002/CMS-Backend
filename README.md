# CMS Backend

Simple REST API for a mock CMS: auth (JWT), posts, categories.
Node.js + Express + MySQL (mysql2).

## Setup

```bash
npm install
cp .env.example .env   # điền thông tin kết nối MySQL của bạn
npm run dev   # or: npm start
```

Server runs at `http://localhost:4000`. Cần một database MySQL đã tồn tại
(mặc định tên `cms`, đổi qua `DB_NAME` trong `.env`). Bảng và dữ liệu mẫu sẽ
tự động được tạo khi server khởi động lần đầu:

- Admin login: `admin@example.com` / `admin123`
- 2 sample categories, 2 sample posts

## Biến môi trường (.env)

| Biến | Mô tả |
|------|-------|
| PORT | Port chạy server (mặc định 4000) |
| JWT_SECRET | Secret ký JWT |
| CORS_ORIGIN | Origin cho phép CORS |
| DB_HOST | Host MySQL (vd: RDS endpoint) |
| DB_PORT | Port MySQL (mặc định 3306) |
| DB_USER | User MySQL |
| DB_PASSWORD | Password MySQL |
| DB_NAME | Tên database |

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
