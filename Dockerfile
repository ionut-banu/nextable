# syntax=docker/dockerfile:1
#
# One image, one process: FastAPI serves the API under /api and the built
# React app everywhere else, so both surfaces share an origin (the session
# cookie is first-party and CORS never enters into it).
#
#   docker build -t nextable .
#   docker run --rm -p 8000:8000 -v nextable-data:/data \
#     -e STAFF_PASSWORD=... -e SESSION_SECRET=$(openssl rand -hex 32) nextable
#
# Build context is the repository root.

# --- Stage 1: build the frontend ---------------------------------------------
FROM node:22-alpine AS frontend
WORKDIR /frontend

# Manifests first so the dependency layer is cached until they change.
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
# Runs the type check, then `vite build` into /frontend/dist.
RUN npm run build


# --- Stage 2: the backend, plus the built frontend ---------------------------
FROM python:3.13-slim AS runtime

COPY --from=ghcr.io/astral-sh/uv:0.8 /uv /usr/local/bin/uv

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

# Locked, runtime-only dependencies, in their own cached layer.
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend/alembic.ini ./
COPY backend/app ./app
COPY backend/migrations ./migrations
COPY backend/scripts ./scripts
COPY --from=frontend /frontend/dist ./static

# Not root, and the only writable path is the data directory. SQLite lives
# there so a volume can carry it across container restarts.
RUN useradd --system --no-create-home --uid 10001 nextable \
    && mkdir /data && chown nextable /data
USER nextable

# STAFF_PASSWORD and SESSION_SECRET are deliberately not set here: secrets do
# not belong in an image, and the app refuses to start without them.
ENV FRONTEND_DIST=/app/static \
    DATABASE_URL=sqlite:////data/nextable.db

VOLUME /data
EXPOSE 8000

# The app refuses to boot against a schemaless database, so migrate first.
# `exec` replaces the shell with uvicorn, so it is PID 1 and gets SIGTERM.
CMD ["sh", "-c", "alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers"]
