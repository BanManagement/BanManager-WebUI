# BanManager WebUI — Agent Notes

Web UI for BanManager: Koa server + Next.js 14 front-end, GraphQL API (Apollo),
MySQL via knex with db-migrate migrations, oclif CLI (`bmwebui`, entry
`bin/run.js`), Jest unit tests, Cypress e2e.

## Package manager: npm

`package-lock.json` exists — use `npm ci`, not pnpm/yarn. `engines` says
`22 || 24`; other Node versions generally work but print an engines warning
(and are unsupported).

## Commands

```bash
npm ci                 # install
npm run lint           # standardx (standard style)
npm test               # lint + jest --coverage
npm run build          # next build
npm run dev            # server via nodemon + pino-pretty (needs config + MySQL)
```

## Local requirements

- `npm run db:start` / `db:stop` / `dev:setup` drive MySQL through docker
  compose. Either way, the dev server and seed scripts need a reachable
  MySQL — point the connection config at your own instance if you don't use
  the compose one.
- Jest: every suite that needs MySQL calls `server/test/lib/setup.js`,
  which creates a throwaway `bm_web_tests_<hex>` database and runs the
  db-migrate migrations first; a handful of pure unit suites (e.g.
  `setup-parse-config`, `ip`, `locale`) need no database. Without a
  reachable MySQL those suites fail in `beforeAll` (connection refused).
- `setup.js` reads `MYSQL_HOST`/`MYSQL_PORT`/`MYSQL_USER`/`MYSQL_PASSWORD`
  falling back to `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`; the other
  helpers (`setup-fresh.js`, `server/test/fixtures/server.js`) read only
  `DB_*` (the fixture also accepts `BM_DB_*` overrides), so set `DB_*` for a
  full run.
- The setup-wizard suites that create their own database
  (`setup-create-admin-user`, `setup-finalize-atomicity`,
  `setup-mode-boot-decision`, `setup-state-and-admin`) use
  `server/test/lib/setup-fresh.js`, which names it `<namespace>_<hex>`
  (e.g. `bm_setup_admin_test_<hex>`); set `DB_TEST_DB_PREFIX` if your MySQL
  account's grants only cover a fixed prefix (e.g. `bm_web_tests_`).
- `SERVER_FOOTER_NAME=BanManagement` is the only CI-pinned value a suite
  asserts against (`server/test/settings.query.test.js`); other
  environment variables the suites read (`ENCRYPTION_KEY`, `SESSION_KEY`,
  `UPLOAD_MAX_DIMENSION`, `UPLOAD_PATH`, ...) accept any valid value.
- `server/test/{create,delete,update}Server.mutation.test.js` create real
  MySQL users (`DROP USER`/`CREATE USER`/`GRANT`) to test password
  encryption — they need an account with `CREATE USER` privilege and cannot
  run against a restricted-privilege account (CI's MySQL is root).
- CLI (`cli/test/*`) suites spawn `bin/run.js`: oclif's shell detection falls
  back to `os.userInfo()`, which throws `ERR_SYSTEM_ERROR` on accounts
  without a passwd entry (some container environments). Setting `SHELL`
  (e.g. `/bin/sh`) avoids it.
- Cypress e2e needs a browser installed (`npx cypress install`); e2e otherwise
  runs in CI.
- `bmwebui setup` is interactive (inquirer) and edits `.env` — a human flow,
  not scriptable.

## Repo pointers

- Server: `server.js`; GraphQL schema/resolvers under `src/` (see `schema/`
  dirs).
- Migrations: `server/data/migrations` (WebUI schema) and
  `server/test/migrations` (test-only BanManager tables) — db-migrate, MySQL
  dialect.
- Setup CLI: `cli/commands/setup/`. `apache.js` prints certbot instructions
  for the operator's server — the repo itself needs no Python.

## Commits and PR titles

Conventional-commit style, lowercase after the colon, with scopes where
natural — e.g. `chore(deps): update dependency multer to v2.4.0`. PR
titles use the same style (not sentence case); a single-commit PR keeps
its commit's title. Commit messages reference the PR or issue number in
parentheses when one exists (`(#1892)`).
