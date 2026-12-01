# Deploy the portfolio with Docker Compose

This deployment uses the Compose project name `saeed-portfolio`, services named `frontend`, `backend`, and `database`, and two named volumes. The only host port is the frontend at `127.0.0.1:9085`. The backend and MySQL stay on Compose networks.

Keep the same Compose project name for every release. The volumes are normally named `saeed-portfolio_mysql` and `saeed-portfolio_uploads`.

## 1. Prepare an isolated directory on the VPS

Run these commands on the VPS with Docker and the Compose plugin installed. Use a user who can run Docker and only use sudo for the host proxy and certificate.

```bash
docker compose version
ss -ltn | grep ':9085 ' || true
git clone YOUR_PORTFOLIO_REPO_URL "$HOME/saeed-portfolio"
cd "$HOME/saeed-portfolio"
umask 077
cp -n deploy/compose.env.example .env
chmod 600 .env
nano .env
mkdir -p -m 700 "$HOME/portfolio-transfer"
```

Set two strong, different passwords in `.env`. A randomly generated hex password avoids shell and Compose interpolation issues. If port 9085 is already used, choose a free port in `.env` and use the same port in the host proxy. Keep the existing web server and proxy configuration for your other sites in place.

## 2. Transfer the existing data from Windows

Run these commands in PowerShell, with the MySQL client tools on PATH. Replace the two placeholders. The database command prompts for your current local MySQL password.

```powershell
Set-Location 'D:\Full Stack Projects\My Protofolio'
$Vps = 'YOUR_SSH_USER@68.210.151.94'
$LocalMySqlUser = 'YOUR_LOCAL_MYSQL_USER'
$Transfer = Join-Path $env:TEMP ('portfolio-transfer-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $Transfer | Out-Null
$Sql = Join-Path $Transfer 'saeed_portfolio.sql'
$Uploads = Join-Path $Transfer 'uploads.tar.gz'

mysqldump.exe --host=127.0.0.1 --user=$LocalMySqlUser -p --single-transaction --no-tablespaces --set-gtid-purged=OFF --skip-add-drop-table --result-file="$Sql" saeed_portfolio
if ($LASTEXITCODE -ne 0) { throw 'MySQL export failed' }

tar.exe -czf "$Uploads" -C "back_end/uploads" .
if ($LASTEXITCODE -ne 0) { throw 'Upload archive failed' }

scp "$Sql" "$Uploads" "${Vps}:portfolio-transfer/"
if ($LASTEXITCODE -ne 0) { throw 'Copy to VPS failed' }
```

The transfer includes the existing admin account, messages, projects, Flyway history, images, and `site/content.json`. These files contain private data. Keep them out of Git and remove the temporary transfer files after verifying the deployment.

## 3. Import once, then start the application

On the VPS from `$HOME/saeed-portfolio`:

```bash
docker compose config --quiet
docker compose build
docker compose up -d --wait database
```

Run this **only on first deployment**. It refuses to import over an existing schema with tables.

```bash
docker compose exec -T database sh -ec '
  export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
  tables=$(mysql -N -u root "$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()")
  if [ "$tables" != 0 ]; then
    echo "Import refused: the database already contains tables." >&2
    exit 1
  fi
  exec mysql -u root "$MYSQL_DATABASE"
' < "$HOME/portfolio-transfer/saeed_portfolio.sql"
```

Import the uploads before starting the backend. This command checks that the target volume is empty before extracting.

```bash
docker compose run --rm --no-deps -T --user 0:0 --entrypoint sh backend -ec '
  cd /var/lib/portfolio/uploads
  if [ -n "$(ls -A)" ]; then
    echo "Import refused: the upload volume is not empty." >&2
    exit 1
  fi
  tar -xzf -
  chown -R 10001:10001 .
' < "$HOME/portfolio-transfer/uploads.tar.gz"

docker compose up -d --wait
docker compose ps
curl -fsS http://127.0.0.1:9085/api/health
```

Check the published projects and their images. Flyway applies pending migrations at backend startup. The imported Flyway history records versions already applied to the database.

## 4. Connect the public domain

Point your existing reverse proxy's dedicated site for `saeed-elsabagh-1.duckdns.org` to `http://127.0.0.1:9085` and enable HTTPS. The proxy must replace `X-Forwarded-For` and `X-Forwarded-Proto` with trusted values so the portfolio can identify the client and issue secure cookies.

For **host Nginx**, `deploy/nginx-compose.conf` is the domain-specific configuration. If this domain already has a site config, update that one instead of enabling a duplicate. If another proxy owns ports 80 and 443, configure the domain there.

For a new certificate with an existing Nginx, create the challenge directory and use this HTTP-only site as the initial configuration:

```nginx
server {
    listen 80;
    server_name saeed-elsabagh-1.duckdns.org;
    location /.well-known/acme-challenge/ { root /var/www/portfolio-acme; }
    location / { return 404; }
}
```

Then test and reload Nginx, obtain the certificate, and install the full configuration for this domain.

```bash
sudo mkdir -p /var/www/portfolio-acme
sudo nano /etc/nginx/conf.d/saeed-portfolio.conf  # Paste the HTTP-only site above.
sudo nginx -t && sudo systemctl reload nginx
sudo certbot certonly --webroot -w /var/www/portfolio-acme -d saeed-elsabagh-1.duckdns.org
sudo install -m 0644 deploy/nginx-compose.conf /etc/nginx/conf.d/saeed-portfolio.conf
sudo nginx -t && sudo systemctl reload nginx
curl -fsS https://saeed-elsabagh-1.duckdns.org/api/health
```

If you changed the port or Certbot reported a different certificate path, update this domain's config before the final test and reload. Test admin login, one project edit, one image upload, the gallery scroll, and a contact submission before sharing the URL.

## Later updates

On Windows, run from the project directory after committing the changes you want to deploy:

```powershell
$Archive = Join-Path $env:TEMP 'saeed-portfolio-code.tar.gz'
git archive --format=tar.gz --output="$Archive" HEAD
if ($LASTEXITCODE -eq 0) {
    scp "$Archive" azureuser@68.210.151.94:saeed-portfolio-code.tar.gz
}
```

On the VPS, unpack the new code into a fresh release directory and reuse the original environment file and Compose project:

```bash
(
  set -e
  base="$HOME/saeed-portfolio"
  test -s "$base/.env"
  mkdir -p "$base/.releases"
  release=$(mktemp -d "$base/.releases/manual-XXXXXXXX")
  tar -xzf "$HOME/saeed-portfolio-code.tar.gz" -C "$release"
  docker compose -p saeed-portfolio --env-file "$base/.env" -f "$release/compose.yaml" up -d --build --wait --wait-timeout 180
  curl -fsS https://saeed-elsabagh-1.duckdns.org/api/health
)
```

Keep `.env`, the Compose project name, and both volumes. Run the import only for an empty first deployment. Do not run `docker compose down -v` or remove the volumes if you want to retain the data. Use `docker compose -p saeed-portfolio logs --tail=100 backend` from the active release with its Compose settings for backend errors.

GitHub Actions runs CI to check the code. Deploy updates manually using the commands above.