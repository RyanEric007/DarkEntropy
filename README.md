# DarkEntropy.org · Operations runbook

[Live portfolio](https://darkentropy.org/) · [Release procedure](#release-a-version) · [Troubleshooting](#troubleshooting) · [Configuration examples](examples/)

I run my portfolio on a Raspberry Pi with Ubuntu Server and CasaOS. Nginx serves static files from a read-only Docker mount. I can change releases by switching a symbolic link, so routine content updates leave the container running.

## Request path

```mermaid
flowchart TD
    A[Visitor] -->|HTTPS| B[Cloudflare]
    B -->|www redirect| C[Canonical URL]
    B -->|Root hostname| D[Cloudflare Tunnel]
    D -->|Loopback HTTP| E[Nginx in Docker]
    E --> F[current symlink]
    F --> G[Active release]
```

Cloudflare redirects the www hostname to the root domain, preserving the path and query string. An existing tunnel connector runs in host network mode. Its origin is the loopback port published by Docker. Administration uses a separate SSH connection over Tailscale. The portfolio terminal only navigates the page in the browser.

## Files and responsibilities

| Component | Purpose |
| --- | --- |
| [Compose example](examples/compose.yaml) | Publish Nginx on loopback and mount the web tree read-only |
| [Nginx example](examples/default.conf) | Resolve the active release, set headers, cache assets and serve error pages |
| [Release switch](examples/switch.sh) | Demonstrate the link swap and page comparison used by the deployment manager |
| [Public checks](examples/check.sh) | Test the canonical page, redirect, metadata and error handling |
| [Operations](operations.md) | Backup, restore, monitoring and configuration changes |

The examples use a disposable directory and example port. They omit production identifiers and access configuration.

## Release a version

1. Create a new numbered directory under `www/ver/`. Keep the previous release intact. Put only public web files in the new directory.
2. Copy HTML, stylesheets, scripts, images, icons and metadata together. Include hidden public files such as `.well-known/security.txt`. Update cache keys for changed assets.
3. Verify the release checksum manifest against the staged files. Back up the current site and Nginx configuration before switching.
4. From the deployed site's `www/ver/` directory, run the existing manager. Example for the v8 release:

   ```bash
   bash toggle.sh status
   bash toggle.sh list
   bash toggle.sh 8
   ```

5. Confirm Nginx returns HTTP 200 and the response body matches the selected index. Compare each local asset against its release copy too. The manager checks the index. The deployment wrapper checks the other files.
6. Run [the public checks](examples/check.sh) from outside the host. Test the portrait, terminal's help command, reduced motion and mobile navigation. Cloudflare can rewrite email links, so compare exact bytes at the origin only.

### Roll back

If the new page fails its local health check, the manager attempts to restore the previous link. For a broken asset or visual regression, check the recorded previous version before rolling back.

```bash
bash toggle.sh history
bash toggle.sh rollback
bash toggle.sh status
```

If the current release is too damaged to pass the manager's initial check, use the [recovery procedure](operations.md#recover-a-broken-release). Changing the release does not restore Nginx configuration or clear edge caches.

## Troubleshooting

| Symptom | First check | Next action |
| --- | --- | --- |
| Root works, www returns 404 | Inspect the redirect response without following it | Check the proxied www record and hostname rule |
| Public 502, local page works | Confirm the tunnel connector can reach the configured origin | Check HTTP scheme and host networking |
| Local 403 or 404 | Resolve the active link inside the container | Check mount scope, permissions and index filename |
| HTML loads without styling | Inspect CSS response status and content type | Verify release paths and cache keys |
| Effects are paused | Check reduced motion and the saved FX preference | Use the page's motion toggle |
| Security contact returns 403 | Check the exact path exception | Keep the general hidden-file restriction in place |

## Public endpoints

[Robots](https://darkentropy.org/robots.txt) · [LLM summary](https://darkentropy.org/llms.txt) · [Sitemap](https://darkentropy.org/sitemap.xml) · [Manifest](https://darkentropy.org/site.webmanifest) · [Security contact](https://darkentropy.org/.well-known/security.txt)

For private security reports, use the contact above. Keep credentials, host inventories, logs, backups and screenshots containing account data out of public issues.
