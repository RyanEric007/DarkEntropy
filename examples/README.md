# Local example

Use a fresh directory on Linux with Docker Compose, Bash, curl, cmp, GNU mv and flock. Run from this folder. The demo has no tunnel or external listener.

```bash
mkdir -p www/ver/{1,2}
echo 'First release' > www/ver/1/index.html
echo 'Second release' > www/ver/2/index.html
echo 'Page not found' > www/ver/1/404.html
cp www/ver/1/404.html www/ver/2/
ln -s ver/1 www/current
docker compose config -q
docker compose up -d
docker compose exec -T nginx nginx -t
curl -fsS http://127.0.0.1:8090/
bash switch.sh 2
bash switch.sh 1
docker compose down
```

The demo illustrates the atomic switch and origin comparison. Production also records history and verifies the full release. The example omits HSTS for local HTTP. The separate check.sh script tests the public site.
