# ICTA DPAS (Backend)

## Setup Instructions

1. Install dependencies:

```bash
pnpm install
```

2. Create a `.env` file in this folder:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=dpas
KAFKA_CLIENT_ID=dpas-permits-service
KAFKA_BROKER=localhost:9092
```

3. Start the backend:

```bash
pnpm run start:dev
```

Backend will run on `http://localhost:3000`.

## How To Run The Frontend

Assuming your React app is in a separate frontend folder:

1. Open a new terminal and go to the frontend project.
2. Install dependencies:

```bash
pnpm install
```

3. Start frontend dev server:

```bash
pnpm run dev
```

Frontend should run on `http://localhost:5173`.

## Assumptions Made

- Backend and frontend are run locally on the same machine.
- Backend runs on port `3000`.
- Frontend runs on port `5173` (Vite default).
- PostgreSQL is running locally and reachable with the `.env` values above.
- Kafka is running locally on `localhost:9092`.
- CORS is enabled in backend for `http://localhost:5173`.
