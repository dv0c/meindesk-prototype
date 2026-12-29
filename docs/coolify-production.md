# Meindesk production checks

Production follows the `main` branch of `dv0c/meindesk-prototype` through the Coolify GitHub App. Check the repository ID as well as the branch when reconnecting a source. The repository ID is 1078912937.

After pushing, check that a webhook deployment appears for the pushed commit. Wait for the rolling update to finish, then compare the running revision with the commit on GitHub.

```sh
git ls-remote origin refs/heads/main
curl --fail --silent --show-error https://www.meindesk.gr/api/cron/sync/version
```

Check the apex, www and each configured tenant over HTTPS. Verify that their content belongs to the expected site. Use a disposable non-admin account for the dashboard and upload tests. Delete the uploaded file and test records afterwards.

Run the Studio task every ten minutes and the analytics rollup daily at 02:00 UTC on one active application only. Keep the MongoDB replica set private. When switching application containers, reuse the existing database and secrets.

## Rolling updates

Use the Railpack start command `exec node .next/standalone/serve-production.mjs` so the supervisor receives SIGTERM directly. Configure the Coolify HTTP check for GET `http://localhost:3000/api/ready` every 2 seconds, 3 retries, 3 seconds timeout, 15 seconds startup allowance. Keep the proxy overlap at 10 seconds and the Docker stop grace period at 30 seconds.

The old container fails readiness during the first 10 seconds of shutdown while serving requests. This gives Docker and Traefik time to withdraw it. Next.js then receives SIGTERM and has the remaining grace period to finish requests. Keep the probe interval and retry count in sync with the supervisor. For images older than this supervisor, use the previous start command and a compatible health check such as `/api/cron/sync/version`.
