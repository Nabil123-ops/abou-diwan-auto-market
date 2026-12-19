# Abou Diwan Worker deployment

The Cloudflare build uses D1 for the five application tables and a private R2 bucket for uploads and imported photography. Supabase Auth continues to issue and verify sessions. Existing user IDs and role assignments are preserved. The application does not copy passwords. An unbound Lovable build continues to use its existing database and storage.

## Local rehearsal

Use Node 24 and the dependencies in bun.lock. From the project root, run the following commands in a development checkout. The example UUID is for local testing only.

```sh
npm run showroom:import -- --public
SHOWROOM_WORKER_NAME=local-showroom SHOWROOM_D1_ID=00000000-0000-0000-0000-000000000001 npm run build
npm run showroom:smoke
```

Public mode imports visible data only and writes a public-preview marker. The smoke test makes a disposable copy of this local database and bucket. It runs the built Worker with external networking disabled and simulated authentication. It exercises the public pages, private drafts, uploads, edits, stale updates, inquiries, staff roles and media responses. The local state under .wrangler is excluded from Git.

## Production migration

1. Confirm the target Worker, routes, account and current bindings. Use the existing dedicated D1 database and private R2 bucket, both named `joseph`. The public catalog may already be staged with the staging marker. Leave public access disabled. Retain the source and the previous deployment for rollback.
2. Use a trusted migration environment. Supply `CLOUDFLARE_ACCOUNT_ID`, `SHOWROOM_D1_ID` and a scoped `CLOUDFLARE_API_TOKEN` with D1 and R2 read/write and bucket domain read access. Check that `SUPABASE_URL` and the publishable key point to this showroom. Supply either `SHOWROOM_SOURCE_ADMIN_TOKEN` for a current showroom admin session or `SUPABASE_SERVICE_ROLE_KEY` for this project. Keep secrets out of Git, client variables, logs and command arguments. The repository's shared .env is tracked. Never put private values there.
3. Optionally run `npm run showroom:import -- --local` for an authenticated rehearsal. Protect this local copy because it includes private records. During the final transfer, pause source writes including contact submissions, registration and staff edits. Run `npm run showroom:import -- --remote` once from the trusted environment. The importer creates the D1 schema, copies all five tables, resolves gallery order, stores referenced images by content hash, and archives unreferenced media and static images with a private manifest. Static site assets remain bundled for fast delivery. Only the application's media paths are served.
4. Wait for the complete marker. The importer compares every object and row, checks references and reads the source again. Failed attempts can resume against unchanged source data. If rows changed or were removed, repeat against a fresh database. Keep the source active if verification fails. Never promote a partial database or change its marker manually.
5. Set `SHOWROOM_D1_ID` and `SHOWROOM_WORKER_NAME` in the Worker build environment for every production build. Include the existing public Supabase configuration. Run `npm run build` and review the generated .output/server/wrangler.json for the correct name, DB, MEDIA, SHOWROOM_STORAGE and ASSETS. Preserve any other existing bindings. Use the project's Wrangler deployment with this generated configuration. No Cloudflare API token or source admin session belongs in the runtime. First-owner registration on a project with no admins additionally requires the existing server-side Supabase service credentials and a random SHOWROOM_SETUP_CODE of at least 32 characters. Remove the setup code once used.
6. Verify the Worker URL, sitemap, a listing with images, real staff sign-in, an upload and an inquiry before switching traffic and resuming writes. Point all production entry points at the same Worker. Unbound previews remain independent. Do not keep a second writable production site. If rollback becomes necessary after new writes, preserve and reconcile D1 and R2 changes before reopening the original site.

## Provisioning the requested administrator

After the complete marker is verified, run `npm run showroom:admin` from the trusted migration environment. Supply the existing Cloudflare and Supabase service credentials plus private environment variables `SHOWROOM_ADMIN_EMAIL` and `SHOWROOM_ADMIN_PASSWORD`. This creates a confirmed Supabase Auth account (no email confirmation message), preserves its admin role in the source and assigns the same user ID in D1. It verifies password sign-in and the D1 role. Existing accounts are never reset or overwritten. Keep the password out of Git, logs, and shared files.
