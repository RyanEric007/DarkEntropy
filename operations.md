# Operating the site

[Back to the runbook](README.md)

## Configuration changes

Mount the entire web tree so the relative link target resolves inside the container. A single-file bind mount can keep the previous inode after an editor replaces the host file. Check the configuration inside the container before reloading.

```bash
docker compose exec -T nginx nginx -t &&
docker compose exec -T nginx nginx -s reload
```

Keep the previous configuration outside the web root. If validation fails, restore it and retest. Check the security contact and a missing page after every reload. For a new domain, verify HTTPS before enabling HSTS. Scope it to the main hostname until every subdomain is ready.

## Backups and recovery

The deployment wrapper creates a local archive of Compose, Nginx and the web tree. Store the deployment history and previous-version marker separately if they are needed after a rebuild. Archives may contain sensitive information. Keep them outside the web root and this repository.

For off-device backups, verify the expected NAS filesystem is mounted before writing. Check archive integrity, set retention and periodically restore into an isolated directory. Test the restored configuration and links on a spare loopback port before switching traffic.

## Recover a broken release

Pause deployments and inspect the link and available versions. Confirm the known-good directory contains a readable index and all dependencies. From the site root on Linux, with no other deployment running, set `version` to the verified deployment folder number. For example, use `4` to restore website release `9.3` if its files are intact.

```bash
(
  set -eu
  version=4
  test -L www/current
  test -s "www/ver/$version/index.html"
  tmp=$(mktemp -d www/.restore.XXXXXX)
  ln -s "ver/$version" "$tmp/current"
  mv -Tf "$tmp/current" www/current
  rmdir "$tmp"
)
```

Verify the page locally and publicly. This fallback bypasses the manager's state tracking. Record the manual recovery and use an explicit version on the next deployment.

## Monitoring checklist

Compare the loopback response with the active index. Check the public page independently from another network to detect loss of power or connectivity. Alert on persistent failures, certificate problems and unexpected redirects. Verify backup freshness and refresh the security contact before its expiry date. These are operating recommendations, not claims about active schedules.
