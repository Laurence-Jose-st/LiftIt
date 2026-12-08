# Elective Web App

Full-stack elective/course management web app.

## Stack

- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express
- **Database:** PostgreSQL via Prisma ORM
- **Auth & Data:** Supabase (anon key only — never commit a `service_role` key)

## Setup

1. **Install dependencies:**

```bash
cd frontend && npm install
cd ../backend && npm install
```

2. **Set environment variables:**

Copy the example files and fill in your values:

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

3. **Set up the database:**

```bash
cd backend && npm run prisma:migrate
```

## Run locally

```bash
cd backend && npm run dev   # http://localhost:3000
cd frontend && npm run dev  # http://localhost:5173
```
