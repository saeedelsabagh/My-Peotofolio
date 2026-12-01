# Linux VPS deployment

For the containerized deployment, follow [the Docker Compose guide](DOCKER.md). This page covers the standalone systemd setup.

Use one domain for the Vite build and the Spring Boot API. Nginx serves the frontend and forwards the API and uploaded images to Spring Boot on loopback. Keep MySQL private.

## Prepare the release

1. Run the two GitHub Actions checks. Build the frontend with `npm ci` and `npm run build` inside `front_end`. Package the backend with the Maven wrapper and Java 21.
2. Place the frontend build in `/opt/portfolio/releases/<release>/front_end/dist` and the executable JAR in `/opt/portfolio/releases/<release>/back_end/portfolio-api.jar`. Point `/opt/portfolio/current` at that release directory. Keep releases readable by Nginx and the service account.
3. Create an unprivileged user and group named `portfolio`. Create `/var/lib/portfolio/uploads` owned by that account. Install `portfolio.env.example` as `/etc/portfolio/portfolio.env` with mode 0600, then fill in the real database connection. Give the database account access only to the portfolio schema, with the permissions needed for Flyway and application queries.

## Keep the existing data

- **On the first deployment**, point the service at the existing database if it is already reachable from the VPS. Otherwise, transfer the existing MySQL schema and data, including `flyway_schema_history`, into an empty destination database before starting Spring Boot. Never import over an existing production schema. Check the destination project, profile, admin and contact-message counts before starting.
- Copy the existing `back_end/uploads` contents to `/var/lib/portfolio/uploads`. This includes the project and profile images and `site/content.json`. Check that the `portfolio` service account can read and write these files.
- **For every later release**, keep the same database URL and upload directory. Deploy only the new code. Flyway applies pending migrations and history is retained. The production profile disables Flyway clean and Hibernate schema generation. Review new migrations before applying them, since a migration can still intentionally change or remove data.

## Start and verify

1. Install `portfolio.service` in `/etc/systemd/system`, run `sudo systemctl daemon-reload`, then `sudo systemctl enable --now portfolio`.
2. The configured domain is `saeed-elsabagh-1.duckdns.org`. Confirm that DNS points to this VPS. Obtain a TLS certificate for this domain and confirm that its paths match `nginx.conf`. Install the configuration in `/etc/nginx/conf.d/portfolio.conf`, run `sudo nginx -t`, and reload Nginx. The example uses direct traffic to Nginx. If using a CDN or load balancer, configure trusted client IP forwarding before relying on IP-based rate limits.
3. Check `GET /api/health` through HTTPS. It returns 200 when MySQL responds and 503 when it does not. Check that unauthenticated access to `/api/admin/contact-messages` is rejected. Test administrator sign-in, save, a test photo upload and removal, gallery loading while scrolling, and a test contact message and its WhatsApp reply link.
4. Configure an HTTPS monitor for `/api/health`. Check backend logs with `sudo journalctl -u portfolio` and Nginx logs if the monitor reports a failure. Expose only the required web and SSH ports.
5. For a code-only rollback after a compatible migration, repoint `current` to the previous release and restart `portfolio`. Leave the database and upload files in place. Check schema compatibility before rolling back code across a migration.
