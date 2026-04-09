# Backend GT Project

## 🚀 Quick Start & Fix for "node start" Error

**❌ Wrong:** `node start` → Error: Cannot find module 'start'

**✅ Correct:** `npm start` or `npm run dev` → Runs `node src/app.js`

## Setup

1. Copy `.env.example` to `.env` and fill in your Supabase/PostgreSQL credentials (DB_PASSWORD required)
2. Install dependencies: `npm install` (if not done)
3. Run: `npm run dev` (development with nodemon) or `npm start` (production)

## Project Structure

Clean architecture: controllers → services → repositories → models (Sequelize + Supabase PostgreSQL)

## API Endpoints

- `POST /api/projects` - Create project
- `GET /api/projects` - List projects
- `POST /api/projects/:id/inputs` - Add inputs
- `POST /api/projects/:id/calculate` - Calculate
- `GET /api/categories` - Categories

Test with curl (after DB setup):

```
curl -X POST http://localhost:3000/api/projects -H "Content-Type: application/json" -d "{\"name\":\"Test\",\"type\":\"structure\"}"
```
