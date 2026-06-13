# Local Setup Guide — Inventory & Order Management System

Run **three terminals** side-by-side: one for Postgres, one for the backend, one for the frontend.

---

## 1 — Prerequisites (install once)

### PostgreSQL
```bash
brew install postgresql@15
brew services start postgresql@15

# Add psql to PATH (add to ~/.zshrc too)
export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"

# Verify
psql --version
```

### Python virtual-env tooling (already on macOS)
```bash
python3 --version   # needs 3.9+
```

### Node (already installed — v24 detected)
```bash
node --version   # v24 ✓
npm --version
```

---

## 2 — Database Setup (run once)

```bash
# Create the database
createdb inventory_db

# Verify connection
psql inventory_db -c "SELECT 1;"
```

> If `createdb` is not found, run:
> `export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"` first.

---

## 3 — Backend Setup

### 3a — Create virtual environment & install deps
```bash
cd /Users/I768845/Downloads/ethara/backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
```

### 3b — Create a `.env` file
```bash
cat > .env << 'EOF'
DATABASE_URL=postgresql://postgres@localhost:5432/inventory_db
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
EOF
```

> On macOS with Homebrew Postgres the default user is your macOS username,
> not `postgres`. Use `whoami` and substitute if needed:
> `DATABASE_URL=postgresql://<your-username>@localhost:5432/inventory_db`

### 3c — Update database.py to read .env
The `.env` is loaded automatically. Just make sure you activate the venv
every time you open a new terminal:
```bash
source /Users/I768845/Downloads/ethara/backend/.venv/bin/activate
```

### 3d — Start the backend
```bash
cd /Users/I768845/Downloads/ethara/backend
source .venv/bin/activate

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

✅ API available at: http://localhost:8000  
✅ Swagger UI at:   http://localhost:8000/docs  
✅ Tables are auto-created on first startup.

---

## 4 — Frontend Setup

### 4a — Install dependencies (run once)
```bash
cd /Users/I768845/Downloads/ethara/frontend
npm install
```

### 4b — Create a `.env` file
```bash
cat > .env << 'EOF'
VITE_API_URL=http://localhost:8000
EOF
```

### 4c — Start the frontend dev server
```bash
cd /Users/I768845/Downloads/ethara/frontend
npm start
```

✅ Frontend available at: http://localhost:3000

---

## 5 — Quick-Start Cheat Sheet

Open **3 separate terminals** and run one command in each:

| Terminal | Command |
|----------|---------|
| **1 – Postgres** | `brew services start postgresql@15` |
| **2 – Backend**  | `cd ethara/backend && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000` |
| **3 – Frontend** | `cd ethara/frontend && npm start` |

---

## 6 — Verify Everything Works

```bash
# Health check
curl http://localhost:8000/health
# → {"status":"healthy"}

# Create a test product
curl -X POST http://localhost:8000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Widget","sku":"TW-001","price":9.99,"quantity":100}'

# List products
curl http://localhost:8000/api/products

# Open the UI
open http://localhost:3000
```

---

## 7 — Stopping Services

```bash
# Stop Postgres
brew services stop postgresql@15

# Stop backend / frontend
# Press Ctrl+C in each terminal
```

---

## 8 — Troubleshooting

| Problem | Fix |
|---------|-----|
| `psql: command not found` | `export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"` |
| `role "postgres" does not exist` | Replace `postgres` in DATABASE_URL with `$(whoami)` |
| `Address already in use :8000` | `lsof -ti:8000 \| xargs kill` |
| `Address already in use :3000` | `lsof -ti:3000 \| xargs kill` |
| `ModuleNotFoundError` | Make sure venv is active: `source backend/.venv/bin/activate` |
| CORS errors in browser | Confirm `ALLOWED_ORIGINS` in backend `.env` includes `http://localhost:3000` |
| Frontend can't reach API | Confirm `VITE_API_URL=http://localhost:8000` in frontend `.env` |

---

## 9 — Project URLs Summary

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |
| Dashboard endpoint | http://localhost:8000/api/dashboard |

