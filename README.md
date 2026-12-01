sed: --: No such file or directory
# NumberLock

NumberLock is a voice-operated ledger for Indian small businesses. It records sales, payments, purchases and expenses through a confirmation-first workflow and keeps organization-scoped records with an audit trail.

## Local development

1. Copy `.env.example` to `.env` and set a strong `AUTH_SECRET`. `OPENAI_API_KEY` is optional for startup but required for voice parsing.
2. Run `docker compose up -d db`.
3. Run `npm install && npm run db:migrate && npm run dev`.
4. Open `http://localhost:3000` and create a workspace.

To run the complete containerized stack, build the app after the database has been migrated: `docker compose up --build`.

## Production

Set `DATABASE_URL`, `AUTH_SECRET`, `OPENAI_API_KEY` and `OPENAI_MODEL` in the hosting provider. Run `npm run db:migrate` against the production database before serving traffic. Never expose the OpenAI key to client-side code.

## Safety properties

- HTTP-only signed sessions and scrypt password hashing.
- Organization-scoped queries for tenant isolation.
- Idempotency keys for financial writes.
- Append-only audit log for ledger mutations.
- Explicit confirmation before voice-derived entries are saved.
