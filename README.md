# Nextable

**Restaurant waitlist manager.** Replaces the paper list and the buzzer at a restaurant's front door.

A host adds walk-in parties to a queue, the app quotes each party a wait time that gets more accurate as the restaurant serves more guests, and each party gets a private link showing their live position. When a table opens, the host taps **Notify** and the guest's phone turns into a full-screen "your table is ready" card.

The name is "next" + "table" — the next available table.

Built for the AI Dev Tools Zoomcamp 2026 (homework 02).

## Status

The approved specification is [docs/spec.md](docs/spec.md), and implementation follows its four stages:

1. **Specification** — the spec, the API contract, and the agent instructions.
2. **Frontend prototype** — both surfaces, clickable end to end. Done; the mock it was built against has been removed.
3. **Backend integration** — real routes and wait-time logic, with the frontend talking to them.
4. **Persistence** — SQLAlchemy, migrations, and a seed command. *In progress.*

The API contract is generated from the running app into [openapi.yaml](openapi.yaml).

## Running it

Two terminals, and the staff password from `backend/.env`:

```bash
cd backend
cp .env.example .env
uv sync && uv run alembic upgrade head && uv run python scripts/seed.py
uv run uvicorn app.main:app --reload --port 8000

cd ../frontend && npm run dev       # http://localhost:5173/host
```

### Docker

One image builds the frontend and serves it, with the API, from a single process on port 8000. The schema is migrated on start; SQLite lives in the `/data` volume.

```bash
docker build -t nextable .
docker run --rm -p 8000:8000 -v nextable-data:/data \
  -e STAFF_PASSWORD=choose-one -e SESSION_SECRET=$(openssl rand -hex 32) nextable
# http://localhost:8000/host
```

[backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) have the detail. Data is kept in SQLite by default; `DATABASE_URL` points the app at anything SQLAlchemy speaks.

## Scope

Two surfaces: a **host console** at `/host` behind a shared staff password, and a **guest status page** at `/w/{token}` where the link itself is the credential.

Walk-ins only, one restaurant, and no real SMS — the app is fully demonstrable offline, with no third-party accounts, no API keys, and no per-message costs. [Section 3 of the spec](docs/spec.md) lists what is deliberately out of scope.

Python and FastAPI on the backend, React and TypeScript on the frontend, SQLite for storage.

## Documentation

- [docs/spec.md](docs/spec.md) — the full specification and the source of truth.
- [AGENTS.md](AGENTS.md) — working agreement for AI coding assistants.
