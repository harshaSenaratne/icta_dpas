# Digital Permit UI (Frontend)

## Setup

1. Make sure Node.js 18+ is installed.
2. Install dependencies:

```bash
npm install
```

3. Create env file:

```bash
cp .env.example .env
```

Default API URL:

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Run Frontend

Start dev server:

```bash
npm run dev
```

Open the URL shown in terminal (usually `http://localhost:5173`).

For production build:

```bash
npm run build
```

## Assumptions Made

- Backend is running at `http://localhost:3000`.
- Required endpoints exist:
  - `POST /permits`
  - `GET /permits/:id`
  - `GET /permits?status=APPROVED` (status filter is optional)
  - `PATCH /permits/:id/status`
- `POST /permits` returns a permit id (`permitId` or `id`).
- Permit details contain at least: business name, permit type, status, created date.
- Status values used in UI are: `UNDER_REVIEW`, `APPROVED`, `REJECTED`.
- CORS is enabled on backend for frontend origin.
