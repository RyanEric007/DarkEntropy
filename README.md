# DarkEntropy.org

[Live portfolio](https://darkentropy.org/) · [Local demo](examples/) · [Release procedure](#release-a-version) · [Recovery](operations.md#recover-a-broken-release) · [Troubleshooting](#troubleshooting)

![Raspberry Pi](https://img.shields.io/badge/Raspberry_Pi-8c1844?style=flat-square) ![Ubuntu Server](https://img.shields.io/badge/Ubuntu_Server-993809?style=flat-square) ![Docker](https://img.shields.io/badge/Docker-1264a3?style=flat-square) ![Nginx](https://img.shields.io/badge/Nginx-12654b?style=flat-square) ![Cloudflare Tunnel](https://img.shields.io/badge/Cloudflare_Tunnel-784301?style=flat-square)

[![Ryan Johanides — DarkEntropy portfolio](public/assets/images/og-image.webp)](https://darkentropy.org/)

I host my portfolio on a Raspberry Pi running Ubuntu Server and CasaOS. This repository contains the static website and the runbook I use to deploy, verify and roll back releases.

## Explore the site

- **[Portfolio terminal](public/js/terminal.js)** — Select the DarkEntropy logo on the [live page](https://darkentropy.org/) to open the terminal. Try `help`, `github` or `cat GitHub/DarkEntropy` for the architecture map. Use `clear` to reset the display and `quit` to close.
- **[Motion controls](public/js/preferences.js)** — The network animation and portrait scan respect reduced-motion preferences.
- **[Portfolio source](src/pages/index.astro)** uses [JSON content](src/data/), [Astro components](src/components/) and [static assets](public/). Nginx serves only the generated files.

## Develop locally

Use Node 24 or newer and npm. From the repository root run the following commands.

~~~sh
npm ci
npx playwright install chromium
npm run dev
~~~

Edit the seven files in [src/data](src/data/). Start with profile.json for the introduction and links, site.json for metadata and the release number, and projects.json for case studies. Skills, certification preparation, education and work experience have separate files. Keep the degree first and diploma second. The PDF uses shorter summary and competency fields from profile.json. RESUME_PHONE in the ignored .env.local file is optional and appears in the public PDF when provided.

Run `npm test` to validate JSON, build the site, render the two-page PDF and test links, viewports and terminal commands. Run `npm run preview` to review the finished dist directory. Review titles, images, school links, security contact, social metadata and external links before deploying. Never serve the project root.

## Start another portfolio

~~~sh
npm run new-site -- ../another-portfolio "Alex Example"
cd ../another-portfolio
npm ci
npx playwright install chromium
npm run dev
~~~

The starter uses sample content, generic artwork and a separate folder. It excludes Git history and deployment settings. Replace the sample data, portrait, icons, metadata and security contact. Search indexing is disabled in the starter's robots.txt. Enable it when ready.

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

Use an existing Linux release root with a current symlink to a numbered ver directory. Configure DEPLOY_HOST (SSH alias), DEPLOY_ROOT (absolute www directory) and ORIGIN_URL (loopback HTTP URL without a trailing slash) in .env.local. SSH, Bash, flock, curl, cmp and sha256sum must be available on the host.

### Release numbering

The [Astro migration](https://github.com/RyanEric007/DarkEntropy/commit/dd47018296a99711c9b823ca98b42920683b9823) used the older numbering scheme. I later [renumbered release 12 as release 3](https://github.com/RyanEric007/DarkEntropy/commit/75e7f0d8318758bf075fbb67eef982b602665c35). The release marker in [site.json](src/data/site.json) identifies this checkout. Check the active symlink on the server before choosing a deployment number.

### Deploy

Record the current target for rollback. Set `release` in `src/data/site.json` to the next unused integer. The examples below assume 10 is active and 11 is available. Substitute your own numbers and choose one deployment command.

~~~sh
npm run release -- deploy 11
# Windows alternative
./scripts/deploy.ps1 -Version 11
# Bash alternative
bash scripts/deploy.sh 11
~~~

The command builds locally and uploads only dist, including hidden public files. It verifies file hashes, changes the link atomically and checks the origin and public release marker. On a failed check it attempts to restore the previous link. Inspect current after connectivity failures. Never reuse a partial directory without inspecting it.

For a separate staging step run npm test, then npm run release -- stage 11. After reviewing the files, run npm run release -- activate 11 from the same build. The deploy scripts do not write to the separate toggle.sh history. Keep a record of the previous version.

### Roll back

If you recorded 10 as the previous release, run `npm run release -- rollback 10`. Otherwise substitute the target you recorded. The target must contain a matching release meta tag and resume.pdf. For older releases without the marker, follow the [manual recovery procedure](operations.md#recover-a-broken-release). Verify the public site, assets and contact links.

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
