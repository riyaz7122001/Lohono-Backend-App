# 🏡 Lohono Villa API — Backend

Villa Availability & Pricing APIs with JWT Authentication, Favorites/Wishlist, and Browse Mode.

## Architecture

```
src/
├── index.ts                         # Entry point — starts server, syncs DB
├── app.ts                           # Express app setup (middleware, routes, error handler)
├── config/
│   ├── index.ts                     # Environment variables config
│   └── database.ts                  # Sequelize instance (TypeScript)
├── controllers/
│   ├── auth.controller.ts           # Auth handlers (register, login, logout, profile)
│   ├── villa.controller.ts          # Villa handlers (availability, quote)
│   └── favorite.controller.ts       # Favorite handlers (toggle, list, IDs)
├── services/
│   ├── auth.service.ts              # Auth business logic (JWT, bcrypt)
│   ├── villa.service.ts             # Villa business logic (dual-mode queries, pricing)
│   └── favorite.service.ts          # Favorite business logic (toggle, list)
├── models/
│   ├── index.ts                     # Model registry & associations
│   ├── User.ts                      # User model (auth)
│   ├── Villa.ts                     # Villa model (PDF Sec 1.2)
│   ├── VillaCalendar.ts             # Villa calendar model (PDF Sec 1.2)
│   └── Favorite.ts                  # Favorite/wishlist model (user ↔ villa)
├── middlewares/
│   ├── auth.middleware.ts            # JWT verification & role-based auth
│   └── errorHandler.ts              # Global error handler (PDF Sec 3.3)
├── routes/
│   ├── index.ts                     # Central route registry (/v1)
│   ├── auth.routes.ts               # Auth routes
│   ├── villa.routes.ts              # Villa routes
│   └── favorite.routes.ts           # Favorite routes
├── utils/
│   ├── ApiError.ts                  # Custom error class with HTTP status
│   ├── catchAsync.ts                # Async error wrapper
│   ├── response.ts                  # Response formatter
│   └── dateHelpers.ts               # Date validation & stay window logic
└── database/
    ├── create-db.js                 # Database create/drop utility
    ├── migrations/
    │   ├── 20250101000001-create-users.js
    │   ├── 20250101000002-create-villas.js
    │   ├── 20250101000003-create-villa-calendar.js
    │   └── 20250101000004-create-favorites.js
    └── seeders/
        └── 20250101000001-seed-villas-and-calendar.js

# Root config files
├── .sequelizerc                     # Sequelize CLI path config
├── sequelize-cli-config.js          # Sequelize CLI DB credentials (JS)
├── .env                             # Environment variables
└── package.json
```

## Prerequisites

- **Node.js** >= 18
- **PostgreSQL** >= 14
- **npm** or **yarn**

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create `.env` in the project root:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lohono_villas
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-secret-key-here
```

### 3. Create database

```bash
npm run db:create
```

### 4. Start the server

```bash
npm run dev
```

On first start, `sequelize.sync({ alter: true })` automatically creates all tables:
- `users` — authentication
- `villas` — villa properties (PDF Sec 1.2)
- `villa_calendar` — per-day availability & pricing (PDF Sec 1.2)
- `favorites` — user wishlists (user_id ↔ villa_id)

You should see:
```
✅ Database connected successfully
✅ Database tables synced
```

### 5. Seed data

```bash
npx sequelize-cli db:seed:all
```

This generates (PDF Sec 1.5):
- 50 villas with readable names across Goa, Lonavala, Alibaug, Coorg
- 36,550 calendar rows (731 days × 50 villas for 2025–2026)
- Rates: random ₹30,000–₹50,000 per night
- Availability: ~75% true

### Alternative: Migrations + Seed (CLI)

If you prefer using Sequelize CLI instead of auto-sync:
```bash
npm run db:migrate
npm run db:seed
```

> **Note:** CLI requires `sequelize-cli-config.js` and `.sequelizerc` in the project root. Do NOT place `database.js` inside `src/config/` — it conflicts with `database.ts`.

---

## API Endpoints

### Auth

| Method | Endpoint             | Auth | Description          |
|--------|----------------------|------|----------------------|
| POST   | /v1/auth/register    | ❌   | Register new user    |
| POST   | /v1/auth/login       | ❌   | Login, returns JWT   |
| GET    | /v1/auth/profile     | ✅   | Get current user     |
| POST   | /v1/auth/logout      | ✅   | Logout (server-side acknowledgement) |

### Villas

| Method | Endpoint                        | Auth | Description                           |
|--------|---------------------------------|------|---------------------------------------|
| GET    | /v1/villas/availability         | ✅   | List villas — browse mode or with dates (API #1) |
| GET    | /v1/villas/:villa_id/quote      | ✅   | Get villa quote with GST (API #2)     |

### Favorites

| Method | Endpoint                   | Auth | Description                                |
|--------|----------------------------|------|--------------------------------------------|
| POST   | /v1/favorites/:villa_id    | ✅   | Toggle favorite (add if absent, remove if present) |
| GET    | /v1/favorites              | ✅   | List all favorited villas (full details)   |
| GET    | /v1/favorites/ids          | ✅   | List favorited villa IDs only (lightweight) |

---

## API #1 — Dual-Mode Availability (PDF Sec 1.3 + 3.1)

The availability endpoint supports two modes:

### Mode A: Browse Mode (no dates)

When `check_in` and `check_out` are omitted, returns **all villas** without availability checks or pricing. Sorted by popularity (rating) descending.

```bash
curl -X GET "http://localhost:3000/v1/villas/availability?page=1&limit=10" \
  -H "Authorization: Bearer <token>"
```

Response — villas have `nights: 0`, `subtotal: 0`, `avg_price_per_night: 0`:
```json
{
  "meta": { "page": 1, "limit": 10, "total": 50 },
  "data": [
    {
      "id": 7,
      "name": "La Harmony",
      "location": "Goa",
      "micro_location": "Anjuna",
      "rating": 4.9,
      "nights": 0,
      "subtotal": 0,
      "avg_price_per_night": 0,
      ...
    }
  ]
}
```

### Mode B: Availability + Pricing (with dates)

When dates are provided, returns **only fully-available villas** with computed pricing. Sorted by `avg_price_per_night` ascending by default.

```bash
curl -X GET "http://localhost:3000/v1/villas/availability?check_in=2025-03-10&check_out=2025-03-13&sort=avg_price_per_night&order=asc&page=1&limit=10" \
  -H "Authorization: Bearer <token>"
```

### Query Parameters

| Param        | Required | Default              | Description                         |
|--------------|----------|----------------------|-------------------------------------|
| check_in     | No       | —                    | Stay start date (YYYY-MM-DD)        |
| check_out    | No       | —                    | Stay end date (YYYY-MM-DD)          |
| sort         | No       | `popularity` / `avg_price_per_night` | Sort field (changes by mode) |
| order        | No       | `desc` / `asc`       | Sort direction (changes by mode)    |
| page         | No       | 1                    | Page number                         |
| limit        | No       | 10                   | Results per page                    |
| location     | No       | —                    | Filter by location (Goa, Lonavala, etc.) |
| min_guests   | No       | —                    | Minimum guest capacity              |
| min_bedrooms | No       | —                    | Minimum bedrooms                    |
| min_price    | No       | —                    | Min avg price/night (dates mode only) |
| max_price    | No       | —                    | Max avg price/night (dates mode only) |
| tags         | No       | —                    | Comma-separated tags (e.g., `Pool Villa,Pet-friendly`) |

---

## API #2 — Villa Quote (PDF Sec 1.4)

Returns nightly breakdown with per-night rate, availability status, and GST computation.

```bash
curl -X GET "http://localhost:3000/v1/villas/12/quote?check_in=2025-01-10&check_out=2025-01-13" \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{
  "villa": { "id": 12, "name": "Haven Kalista", "location": "Lonavala" },
  "check_in": "2025-01-10",
  "check_out": "2025-01-13",
  "nights": 3,
  "is_available": true,
  "nightly_breakdown": [
    { "date": "2025-01-10", "rate": 42000, "is_available": true },
    { "date": "2025-01-11", "rate": 38000, "is_available": true },
    { "date": "2025-01-12", "rate": 45000, "is_available": true }
  ],
  "subtotal": 125000,
  "gst_rate": 0.18,
  "gst": 22500,
  "total": 147500
}
```

---

## Favorites API

### Toggle Favorite

```bash
curl -X POST "http://localhost:3000/v1/favorites/7" \
  -H "Authorization: Bearer <token>"
```

Response (first call — adds):
```json
{ "message": "Villa added to favorites", "data": { "villa_id": 7, "favorited": true } }
```

Response (second call — removes):
```json
{ "message": "Villa removed from favorites", "data": { "villa_id": 7, "favorited": false } }
```

### Get Favorite IDs (lightweight)

```bash
curl -X GET "http://localhost:3000/v1/favorites/ids" \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{ "data": [7, 15, 22, 41] }
```

### Get Favorite Villas (full details)

```bash
curl -X GET "http://localhost:3000/v1/favorites" \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{
  "meta": { "total": 3 },
  "data": [
    { "id": 7, "name": "La Harmony", "location": "Goa", "rating": 4.9, "favorited_at": "2026-02-08T15:30:00Z", ... },
    { "id": 15, "name": "Villa Oceana", "location": "Alibaug", "rating": 4.7, "favorited_at": "2026-02-08T14:20:00Z", ... }
  ]
}
```

---

## Auth Flow

### Register

```bash
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "password": "password123"}'
```

### Login

```bash
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "password": "password123"}'
```

Response:
```json
{
  "message": "Login successful",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com", "role": "user" },
    "tokens": {
      "access_token": "eyJhbGciOiJIUzI1NiIs...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

### Logout

```bash
curl -X POST http://localhost:3000/v1/auth/logout \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{ "message": "Logged out successfully" }
```

> JWT is stateless — the client clears the token on logout. The server endpoint exists for audit logging and future token blacklisting.

---

## Database Schema

### `users`
| Column     | Type         | Notes              |
|------------|--------------|---------------------|
| id         | INTEGER (PK) | Auto-increment      |
| name       | VARCHAR(100) | Required            |
| email      | VARCHAR(255) | Unique, required    |
| password   | VARCHAR(255) | Bcrypt hashed       |
| role       | ENUM         | `admin` or `user`   |
| created_at | TIMESTAMP    |                     |
| updated_at | TIMESTAMP    |                     |

### `villas`
| Column       | Type          | Notes                        |
|-------------|---------------|-------------------------------|
| id          | INTEGER (PK)  | Auto-increment                |
| name        | VARCHAR(200)  | e.g., "Villa Serenity"        |
| location    | VARCHAR(100)  | Goa, Lonavala, Alibaug, Coorg |
| micro_location | VARCHAR(100) | e.g., "Anjuna", "Tungarli" |
| rating      | DECIMAL(2,1)  | 0.0 – 5.0                    |
| review_count | INTEGER      |                               |
| max_guests  | INTEGER       |                               |
| bedrooms    | INTEGER       |                               |
| bathrooms   | INTEGER       |                               |
| pools       | INTEGER       |                               |
| tags        | JSONB         | `["Pool Villa", "Pet-friendly"]` |
| images      | JSONB         | Array of Unsplash URLs        |
| created_at  | TIMESTAMP     |                               |
| updated_at  | TIMESTAMP     |                               |

### `villa_calendar`
| Column       | Type          | Notes                             |
|-------------|---------------|------------------------------------|
| id          | INTEGER (PK)  | Auto-increment                     |
| villa_id    | INTEGER (FK)  | References `villas.id`             |
| date        | DATE          | 2025-01-01 to 2026-12-31           |
| rate        | DECIMAL(10,2) | ₹30,000 – ₹50,000 per night       |
| is_available | BOOLEAN      | ~75% true                          |
| created_at  | TIMESTAMP     |                                    |
| updated_at  | TIMESTAMP     |                                    |

**Index:** `(villa_id, date)` — optimizes date-range lookups.

### `favorites`
| Column     | Type         | Notes                        |
|------------|--------------|-------------------------------|
| id         | INTEGER (PK) | Auto-increment               |
| user_id    | INTEGER (FK) | References `users.id` (CASCADE) |
| villa_id   | INTEGER (FK) | References `villas.id` (CASCADE) |
| created_at | TIMESTAMP    |                              |

**Unique constraint:** `(user_id, villa_id)` — one favorite per user per villa.

---

## Business Rules (PDF Section 1.1)

- **Stay window**: `[check_in, check_out)` — checkout day is excluded from nights charged
- **Availability**: Villa is available iff **every night** in the window is available
- **Pricing**: `subtotal = sum of nightly rates`, `GST = 18% of subtotal`, `total = subtotal + GST`
- **Missing calendar rows**: Treated as unavailable
- **Browse mode**: When no dates provided, all villas returned without availability filtering
- **Favorites**: Toggle-based (POST same endpoint adds/removes), unique per user per villa

## Error Handling (PDF Section 3.3)

| Scenario            | HTTP | Response                                                    |
|---------------------|------|-------------------------------------------------------------|
| Invalid dates       | 400  | `{"error": "invalid_request", "message": "check_in must be before check_out"}` |
| Missing credentials | 400  | `{"error": "invalid_request", "message": "email and password are required"}`   |
| Invalid/expired JWT | 401  | `{"error": "unauthorized", "message": "Invalid or expired token"}`             |
| Villa not found     | 404  | `{"error": "not_found", "message": "villa_id not found"}`   |
| Server error        | 500  | `{"error": "server_error", "message": "unexpected error"}`  |

## Performance Notes

- Availability and subtotal are computed **in the database** using `GROUP BY` and `HAVING` clauses (no per-villa per-day loops in application code)
- Browse mode (no dates) skips the calendar `JOIN` entirely — queries only the `villas` table
- Pagination is applied **after** the availability filter
- Sorting by `avg_price_per_night` is done **server-side** in SQL
- Indexes on `villa_calendar(villa_id, date)` optimize range lookups
- Favorites use a unique index on `(user_id, villa_id)` for fast toggle lookups
- Calendar data is batch-inserted in the seeder (5,000 rows per batch)
- `sequelize.sync({ alter: true })` auto-creates new tables on server start

## Database Commands

| Command | What it does |
|---|---|
| `npm run db:create` | Creates the PostgreSQL database |
| `npm run db:drop` | Drops the database |
| `npm run dev` | Starts server (auto-creates tables via sync) |
| `npx sequelize-cli db:seed:all` | Seeds 50 villas + 2025–2026 calendar |
| `npx sequelize-cli db:seed:undo:all` | Clears all seeded data |
| `npm run db:migrate` | Runs all migrations (alternative to sync) |
| `npm run db:migrate:undo` | Reverts all migrations |