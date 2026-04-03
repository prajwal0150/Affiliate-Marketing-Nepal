# Affiliate Marketing Nepal

Monorepo with a Vite React client and Node.js/Express server.

## Project Structure

- `client/` - Frontend (Vite + React)
- `server/` - Backend API (Node.js + Express)

## Prerequisites

- Node.js 18+
- npm
- MySQL

## Environment Setup

The repository keeps sample environment files only. Real secrets must stay in local `.env` files and never be committed.

### Client

1. Create `client/.env` from `client/.env.example`.
2. Set:
   - `VITE_BACKEND_URL` (example: `http://localhost:4000`)

### Server

1. Create `server/.env` from `server/.env.example`.
2. Fill all placeholders, especially:
   - `SESSION_SECRET`
   - `SQL_*` database values
   - `EMAIL_USER` and `EMAIL_PASS`
   - `GOOGLE_SECRET` and `GOOGLE_CLIENT_ID`

## Install Dependencies

```bash
cd client && npm install
cd ../server && npm install
```

## Run Locally

In two terminals:

```bash
cd server && npm run dev
```

```bash
cd client && npm run dev
```

## Security Notes

- `.env` files are ignored by Git.
- If a secret is ever committed, rotate it immediately and remove it from commit history before pushing.
