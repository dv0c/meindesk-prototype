# Meindesk production checks

Production follows the `main` branch of `dv0c/meindesk-prototype` through the Coolify GitHub App. Check the repository ID as well as the branch when reconnecting a source. The repository ID is 1078912937.

After pushing, check that a webhook deployment appears for the pushed commit. Wait for the rolling update to finish, then compare the running revision with the commit on GitHub.

```sh
git ls-remote origin refs/heads/main
curl --fail --silent --show-error https://www.meindesk.gr/api/cron/sync/version
```

Check the apex, www and each configured tenant over HTTPS. Verify that their content belongs to the expected site. Use a disposable non-admin account for the dashboard and upload tests. Delete the uploaded file and test records afterwards.

Run the Studio task every ten minutes and the analytics rollup daily at 02:00 UTC on one active application only. Keep the MongoDB replica set private. When switching application containers, reuse the existing database and secrets.
