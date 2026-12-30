# DarkEntropy.org

[Live portfolio](https://darkentropy.org/) · [Local demo](examples/) · [Release procedure](#release-a-version) · [Recovery](operations.md#recover-a-broken-release) · [Troubleshooting](#troubleshooting)

![Raspberry Pi](https://img.shields.io/badge/Raspberry_Pi-8c1844?style=flat-square) ![Ubuntu Server](https://img.shields.io/badge/Ubuntu_Server-993809?style=flat-square) ![Docker](https://img.shields.io/badge/Docker-1264a3?style=flat-square) ![Nginx](https://img.shields.io/badge/Nginx-12654b?style=flat-square) ![Cloudflare Tunnel](https://img.shields.io/badge/Cloudflare_Tunnel-784301?style=flat-square)

[![Ryan Johanides — DarkEntropy portfolio](assets/images/og-image.webp)](https://darkentropy.org/)

I host my portfolio on a Raspberry Pi running Ubuntu Server and CasaOS. This repository contains the static website and the runbook I use to deploy, verify and roll back releases.

## Explore the site

- **[Portfolio terminal](js/terminal.js)** — Select the DarkEntropy logo on the [live page](https://darkentropy.org/) to open the terminal. Try `help`, `github` or `cat GitHub/DarkEntropy` for the architecture map. Use `clear` to reset the display and `quit` to close.
- **[Motion controls](js/preferences.js)** — The network animation and portrait scan respect reduced-motion preferences.
- **[Site source](index.html)** — HTML, [CSS](css/), [JavaScript](js/) and [assets](assets/) are ready to serve without a build step.

To preview the site from the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). The [Docker example](examples/) demonstrates deployment separately with two small test pages.

## Request path

Nginx mounts the web tree read-only. Switching the active symbolic link changes the release without restarting the container.

```mermaid
flowchart TD
    A[Visitor] -->|HTTPS| B[Cloudflare]
    B -->|www only| C[301 redirect to root domain]
    B -->|Root domain| D[Cloudflare Tunnel]
    D -->|Loopback HTTP| E[Nginx in Docker]
    E --> F[current symlink]
    F --> G[Active release]
```

Cloudflare redirects the www hostname to the root domain, preserving the path and query string. An existing tunnel connector runs in host network mode. Its origin is the loopback port published by Docker. Administration uses a separate SSH connection over Tailscale. The portfolio terminal runs in the browser and reads a fixed list of public files. It does not execute server commands.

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

Deployment folders use sequential integers. Website release `9.3` was deployed in folder `4`, so `www/current` points to `ver/4`. The next deployment in this example uses `5`. Pass the folder number to `toggle.sh`. Keep existing folders in place so the active link and rollback record stay valid.

1. Choose the next unused number and create its directory under `www/ver/` (for example, `www/ver/5/`). Keep the previous release intact. Put only public web files in the new directory.
2. Copy HTML, stylesheets, scripts, images, icons and metadata together. Include hidden public files such as `.well-known/security.txt`. Update cache keys for changed assets.
3. Verify the release checksum manifest against the staged files. Back up the current site and Nginx configuration before switching.
4. From the deployed site's `www/ver/` directory, check the active version and available folders. Run the last command only after staging and verifying folder `5`. Substitute your actual folder number for later deployments.

   ```bash
   bash toggle.sh status
   bash toggle.sh list
   bash toggle.sh 5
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
