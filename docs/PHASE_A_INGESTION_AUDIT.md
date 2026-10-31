# Phase A — Treasury ingestion configuration audit (2026-10-31)

## Confirmed

- The scheduled workflow is `.github/workflows/treasury-ingest.yml` and sets `DATABASE_URL` from `secrets.DATABASE_URL`.
- Run 41159364571 failed at the ingest step. The reported error was `DATABASE_URL is required for PostgreSQL persistence.`
- `getDatabasePool()` throws when this value is missing.
- `docker-compose.yml` uses a local-only hostname `db`, not automatically reachable from GitHub-hosted runners.
- The existing application has fiscal modules, contextual evidence, publication/versioning, ERC13 Gates 1–8, and forecasting. Preserve these rather than rebuilding.
- PR #4 (TIC release date parser) is open and must be considered before later merges.

## Implemented

The workflow now fails early with a clear configuration message if the secret is absent. The check does not echo the connection string, test network access, create credentials, or change ingestion logic.

## Unverified / blocked

- GitHub secrets cannot be read through the available repository inspection interface. The value may be missing, empty, or inaccessible to this run context.
- Railway project/database existence, public/private connection endpoint, and runner reachability are not verified.
- A non-empty URL alone does not guarantee TLS correctness, database network reachability, permissions, or that migrations have been applied.
- No production ingestion rerun or database migration was performed.

## Safe resolution choices

**Option A: GitHub-hosted runner**, if production PostgreSQL has an explicitly supported, secured external connection endpoint:
1. Confirm DB host/port is reachable from the runner and TLS settings are appropriate.
2. Add the exact reachable connection URL as protected repository secret `DATABASE_URL`. Never paste it in issues, logs, or git.
3. Verify that migrations exist and are applied; test connection and read-only schema access in a secure context first.
4. Review the credential's privileges; ingestion requires only the necessary database access.
5. After configuration is verified, approve a controlled ingestion rerun.

**Option B: Railway scheduled ingestion**, preferable if the PostgreSQL endpoint is private to Railway:
1. Keep the ingestion job within Railway networking and bind the PostgreSQL service's connection variable securely.
2. Set SSL appropriate to the actual connection mode rather than assuming `require` works in every network.
3. Verify migrations, connectivity, schedule and observability.
4. Disable the GitHub Actions ingestion schedule *only after* the Railway replacement is verified, to avoid simultaneous writers or a gap in scheduled ingestion.

## Test plan

- Diff-check the workflow and verify the existing action remains unchanged except for the added check.
- A missing secret must fail before the ingestion step, without printing secrets.
- A present secret should pass preflight, but still requires actual reachability verification.
- Validate existing test suite, typecheck, and build in a suitable execution environment.
- Verify `/api/health` and `/api/snapshot` report persisted, sourced data before declaring deployment ready.

## Source references

- `docs/TREASURY_DATA_CONTRACT.md`
- `docs/ARCHITECTURE.md`
- `docs/ERC13_GATES.md`
- `docs/DEPLOYMENT.md`
- `docs/RAILWAY_DEPLOYMENT.md`
- Issue #1 and PR #4.
