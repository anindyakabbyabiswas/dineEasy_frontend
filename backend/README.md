
# dineEasy – Restaurant Management API

dineEasy is a FastAPI backend that powers authentication, employee & customer management, menu browsing, cart-checkout and order fulfilment for a restaurant.
It stores data in **MySQL** and uses **SQLAlchemy (async)** and **Poetry** for dependency management.

---

## 1. Quick-start (TL;DR)

```bash
# 1. clone & enter the repo
git clone <your-repo-url> dineEasy && cd dineEasy

# 2. drop your .env in the project root (already supplied)
cp file.env .env          # or rename if needed

# 3. install Python deps in an isolated venv
curl -sSL https://install.python-poetry.org | python3 -      # one-time
poetry install

# 4. provision MySQL & import the dump
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS dineEasy;"
mysql -u root -p dineEasy < db_dump/dump.sql                         # your dump file

# 5. run the server
poetry run uvicorn main:app --reload
```

Swagger UI → http://localhost:8000/docs  
Health-check → http://localhost:8000/health

---

## 2. Prerequisites

| Tool | Version | Notes |
| - | - | - |
| Python | 3.9 – 3.12 | Poetry picks it up automatically |
| Poetry | latest | https://python-poetry.org/docs/#installation |
| MySQL | 8.x | older 5.7 works but 8.x is tested |

---

## 3. Environment variables (`.env`)

FastAPI loads them at startup via **python-dotenv** (see `main.py`).
A template is included (`file.env`).  Key sections:

```dotenv
# Database
DATABASE_URL=mysql+aiomysql://root:password@localhost:3306/dineEasy

# JWT
SECRET_KEY=super-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=1
```

Edit values only if your local setup differs.

---

## 4. Database bootstrap

1. Start MySQL (`brew services start mysql`, `sudo service mysql start`, Docker etc.).
2. Create the schema and seed data from the SQL dump:
   ```bash
   mysql -u root -p dineEasy < db_dump/dineEasy.sql
   ```
3. Confirm connection details in `.env` match your server (user, password, port).

---

## 5. Running the API

```bash
poetry run uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

* `--reload` auto-restarts on code changes (dev only).
* Logs include request timings when `ENVIRONMENT=development`.

---

## 6. Project layout (important bits)

```
.
├── api/                 # FastAPI routers
├── core/
│   ├── database.py      # async engine & session factory
│   └── security.py      # JWT helpers & role guards
├── crud/                # data-layer functions
├── db_dump/             # Your MySQL dump files
├── models/              # SQLAlchemy ORM models
├── main.py              # FastAPI app factory & router wiring
├── file.env             # sample environment file
└── pyproject.toml       # Poetry dependencies & scripts
```

---

## 7. Common issues

| Symptom | Fix |
| - | - |
| `pymysql.err.OperationalError: (2003, "Can't connect to MySQL")` | MySQL not running or wrong creds in `.env`. |
| `ModuleNotFoundError` when importing | Ran `uvicorn` without `poetry run`; always use Poetry’s venv. |
| Port 8000 in use | Change `PORT` in `.env` and pass `--port` to uvicorn. |

---

## 8. Production notes (future)

* Remove `--reload`, set `ENVIRONMENT=production`.
* Use a stronger `SECRET_KEY`.
* Serve with a process manager (Gunicorn + Uvicorn workers or systemd).

Happy hacking! 🍽️
