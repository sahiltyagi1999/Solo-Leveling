# soloLeveling - Fitness App

RPG-style full-stack fitness application built with React + Node.js + MongoDB.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally on port 27017

### 1. Install dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Seed the database
```bash
cd backend && npm run seed
```
This seeds 40+ exercises, 4 workout plans (beginner/intermediate for M & F), and 4 matched diet plans.

### 3. Run the app
```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend && npm run dev
```

Open http://localhost:5173

---

## Features

- **JWT Auth** — Register/login with gender + body measurements
- **Workout Plans** — Separate plans for men and women (beginner/intermediate)
  - Exercise images, step-by-step instructions, tips
  - Day-by-day tick-off with completion tracking
  - Calorie burn per exercise (MET-based formula)
- **Alternative Exercises** — Swap any exercise for 2-3 alternatives targeting the same muscle
- **RPG Leveling** — Earn XP, level up (E-Rank → SS-Rank), streak bonuses
- **Level Up Modal** — Full-screen animation when you level up
- **Diet Plans** — Matched to your workout plan with full macro + micronutrient coverage
  - 5-6 meals per day, complete food items with quantities
  - Covers all vitamin/mineral RDAs (no deficiencies)
- **Progress Tracking** — Calendar heatmap, weekly calorie chart, streak tracking
- **Goals** — Create custom goals with XP rewards

## Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Recharts
- **Backend**: Express.js, Mongoose, JWT, bcryptjs
- **Database**: MongoDB
