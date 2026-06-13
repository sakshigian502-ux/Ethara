# Inventory & Order Management System

A production-ready, fully containerised full-stack application built with:

| Layer    | Technology             |
|----------|------------------------|
| Frontend | React 18 + React Router |
| Backend  | Python 3.11 + FastAPI  |
| Database | PostgreSQL 15          |
| Container| Docker + Docker Compose|

---

## 🚀 Quick Start (Docker Compose)

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd ethara

# 2. Copy environment file
cp .env.example .env
# Edit .env and set a strong POSTGRES_PASSWORD if desired

# 3. Build & start all services
docker compose up --build

# 4. Open in browser
#   Frontend  →  http://localhost:3000
#   API docs  →  http://localhost:8000/docs
```

> The first build takes ~3 minutes (node modules + pip install). Subsequent starts are instant.

---

## 🛠 Local Development (without Docker)

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# Set env variable pointing to your local Postgres
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install

# Point at the running backend
REACT_APP_API_URL=http://localhost:8000 npm start
```

---

## 📡 API Endpoints

| Method | Endpoint                  | Description             |
|--------|---------------------------|-------------------------|
| GET    | /api/products             | List all products       |
| POST   | /api/products             | Create product          |
| GET    | /api/products/{id}        | Get product by ID       |
| PUT    | /api/products/{id}        | Update product          |
| DELETE | /api/products/{id}        | Delete product          |
| GET    | /api/customers            | List all customers      |
| POST   | /api/customers            | Create customer         |
| GET    | /api/customers/{id}       | Get customer by ID      |
| DELETE | /api/customers/{id}       | Delete customer         |
| GET    | /api/orders               | List all orders         |
| POST   | /api/orders               | Create order            |
| GET    | /api/orders/{id}          | Get order by ID         |
| DELETE | /api/orders/{id}          | Delete order            |
| GET    | /api/dashboard            | Dashboard statistics    |

Interactive Swagger UI is available at `http://localhost:8000/docs`.

---

## ☁️ Deployment

### Backend → Render

1. Push the `backend/` folder to GitHub.
2. On [Render](https://render.com): **New → Web Service → Docker** → connect repo.
3. Set **Root Directory** to `backend`.
4. Add environment variables:
   - `DATABASE_URL` → from Render's managed Postgres (add-on in the dashboard)
   - `ALLOWED_ORIGINS` → your Vercel frontend URL (e.g. `https://ethara.vercel.app`)
5. Click **Deploy**. Render auto-deploys on every `git push`.

### Frontend → Vercel

1. On [Vercel](https://vercel.com): **New Project → Import Git Repo**.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Create React App**.
4. Add environment variable:
   - `REACT_APP_API_URL` → your Render backend URL (e.g. `https://ethara-api.onrender.com`)
5. Click **Deploy**.

---

## 🐳 Docker Hub (Backend Image)

```bash
# Build & tag
docker build -t <dockerhub-username>/ethara-backend:latest ./backend

# Push
docker push <dockerhub-username>/ethara-backend:latest
```

---

## 🗂 Project Structure

```
ethara/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app & CORS
│   │   ├── database.py      # SQLAlchemy engine & session
│   │   ├── models.py        # ORM models (Product, Customer, Order, OrderItem)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── crud/            # Business logic layer
│   │   └── routers/         # Route handlers
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios API layer
│   │   ├── components/      # React components (Products, Customers, Orders)
│   │   ├── App.jsx          # Routing
│   │   └── App.css          # Global styles
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

