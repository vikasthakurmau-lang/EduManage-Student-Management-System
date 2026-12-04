# EduManage – Student Management System

A full-stack starter project using Next.js, Node.js/Express, PostgreSQL and Prisma.

## Requirements
- Node.js 20+
- PostgreSQL 15+
- npm
- Git

## Structure
- `frontend/` – Next.js App Router UI
- `backend/` – Express REST API and Prisma schema

## Setup

### 1. Database
Create a PostgreSQL database named `edumanage`.

### 2. Backend
```powershell
cd backend
Copy-Item .env.example .env
# Edit DATABASE_URL and JWT_SECRET in .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
API runs at http://localhost:5000

### 3. Frontend
Open a second terminal:
```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```
Frontend runs at http://localhost:3000

## API routes
- `GET /api/health`
- `GET /api/students`
- `POST /api/students`
- `GET /api/teachers`
- `POST /api/teachers`
- `GET /api/attendance`
- `POST /api/attendance`
- `GET /api/exams`
- `POST /api/exams`
- `GET /api/fees`
- `POST /api/fees`

## Notes
This is the initial runnable project foundation. Before real deployment, add production-grade authorization policies, validation, audit logging, secure file storage, backups, rate limiting, and comprehensive tests. Do not use sample credentials or development secrets in production.
