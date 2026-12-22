# Site-ul companiei

Next.js, TypeScript, Tailwind și PostgreSQL. Regulile proiectului sunt în `CLAUDE.md`, deciziile în `docs/DECISIONS.md`, iar datele care lipsesc în `docs/TODO_OWNER.md`.

## Pornire locală

```bash
pnpm install
cp .env.example .env.local
pnpm db:local
pnpm dev
```

Pentru baza locală, `DATABASE_URL` este `postgres://postgres:postgres@127.0.0.1:5432/postgres`.

## Pe server

1. Completează variabilele din `.env.example` într-un fișier `.env` de lângă `docker-compose.yml`, cu `SITE_ENV=production`. Cheile și parolele se generează cu `openssl rand -hex 32`, câte una diferită pentru fiecare.
2. Rulează `docker compose up --build --detach`. Migrările se aplică singure.
3. Pune un reverse proxy cu HTTPS în fața portului `127.0.0.1:3000`. Proxy-ul trebuie să trimită `X-Forwarded-For`.
4. Adaugă în cron:

```cron
*/5 * * * * docker compose exec -T app node scripts/leads-retry.mjs
0 3 * * * docker compose exec -T app node scripts/leads-cleanup.mjs
```

Cont de administrare: `docker compose exec app node scripts/admin-user.mjs adresa@firma.ro`, apoi autentificare la `/admin`.

Export cereri: `docker compose exec -T app node scripts/leads-export.mjs /tmp/leads.csv`.
