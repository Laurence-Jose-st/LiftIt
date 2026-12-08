# Backend REST API

Node.js and Express REST API with Prisma ORM for Neon PostgreSQL database.

## Setup

Stack: **Supabase, React + Vite, Node.js, Express, Prisma ORM, and Neon PostgreSQL** (free/open-source stack).

1. Install **Node.js (LTS)** from the official site and install project dependencies:
```bash
npm install
```

2. Copy `.env.example` (which lists variable names only, with no secret values) to `.env`:
```bash
cp .env.example .env
```

Update `.env` with your local `PORT` (default `3000`) and your Neon PostgreSQL `DATABASE_URL` connection string (do not commit `.env` or secret/service_role keys):
```env
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
PORT=3000
```

Notes:
- `DATABASE_URL` is your PostgreSQL connection string (Neon or Supabase).
- `SUPABASE_ANON_KEY` is the public anon key only — never use a `service_role` key here or in the client.
- Never commit `.env` or any secret values.

3. Generate Prisma client:
```bash
npm run prisma:generate
```

4. Run database migrations:
```bash
npm run prisma:migrate
```

5. Start the backend server locally:
```bash
npm run dev
```

6. Open the local URL in your browser or API client (for example, `http://localhost:3000/api` or `http://localhost:3000/health`).

## Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio for database management

## API Endpoints

- `GET /health` - Health check
- `GET /api` - API welcome message
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user by ID
- `POST /api/users` - Create new user (body: `{ name, email }`)
- `PUT /api/users/:id` - Update user (body: `{ name, email }`)
- `DELETE /api/users/:id` - Delete user

## Project Structure

```text
backend/
├── index.js              # Main server file
├── prisma/
│   └── schema.prisma     # Prisma schema
├── routes/
│   └── index.js          # API routes
├── middleware/
│   └── errorHandler.js   # Error handling middleware
├── .env.example          # Environment variable names template (no secrets)
└── package.json          # Dependencies and scripts
```

## Neon Database Connection

This project is configured to use Neon PostgreSQL. Make sure to:

1. Create a Neon project at https://neon.tech
2. Get your connection string from the Neon dashboard
3. Update the `DATABASE_URL` in your `.env` file
4. Run migrations to set up your database schema