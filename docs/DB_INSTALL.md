# How to install DB


## 1. Copy the env file
cp .env.example .env

## 2. Start PostgreSQL in Docker
docker compose up -d

The local Postgres container is published on `localhost:5433` to avoid collisions with any host Postgres already using `5432`.

## 3. Install dependencies (if not done yet)
npm install

## 4. Run migrations (creates all tables)
npm run db:migrate

## 5. Seed demo data
npm run db:seed