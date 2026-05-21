# SFMS App

## Database

The backend uses MySQL through `mysql2`. On startup it creates the `sfms` database if it does not exist, then creates these tables automatically:

- `users`
- `students`
- `payments`

## Run Locally

Install dependencies:

```powershell
cd frontend
npm ci

cd ../backend
npm ci
```

Start MySQL before starting the backend. Then update `backend/.env` if your MySQL username or password is different:

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3307
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=sfms
JWT_SECRET=change-me-in-production
PORT=5000
```

Start the backend:

```powershell
cd backend
npm start
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.
