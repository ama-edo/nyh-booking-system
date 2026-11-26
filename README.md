# NYH Booking System

Fullstack monorepo for the **NYH Booking System**, structured into separate `frontend/` and `backend/` applications.

## Project Structure

```text
nyh-booking-system/
├── frontend/     # React 19 + TypeScript + Vite + Tailwind CSS
├── backend/      # Laravel API
└── docs/         # Project specifications and documentation
```

## Getting Started

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

Backend API runs by default at `http://localhost:8000`.

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs by default at `http://localhost:5173` and connects to the backend API configured in `frontend/.env.development` (`VITE_API_URL`).

## Common Commands

### Frontend (`cd frontend`)
- `npm run dev` — Start development server
- `npm run build` — Type-check and build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

### Backend (`cd backend`)
- `php artisan serve` — Start Laravel development server
- `php artisan test` — Run backend test suite
