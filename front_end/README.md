# Portfolio frontend

Start Spring Boot in `back_end` with `.\mvnw.cmd spring-boot:run`, then run `npm run dev` here. Spring Boot uses the local MySQL database `saeed_portfolio` by default. It reads `DB_USERNAME` and `DB_PASSWORD`, and Flyway creates the portfolio tables on first startup. Use `PORTFOLIO_DB_URL` to point it to a dedicated database on a different server.

Vite forwards `/api` and `/uploads` to `http://127.0.0.1:8080`. Set `PORTFOLIO_BACKEND_URL` in your Vite environment if the backend uses another address. To preview on a phone or tablet on the same network, run `npm run dev -- --host` and use the Network URL printed by Vite.

For production, serve `dist/` and forward `/api/*` and `/uploads/*` to Spring Boot on the same origin. Run `npm run build` to produce `dist/`.

Project and profile data come from Spring Boot. Other copy stays in `content.js`. The optional `contactFormEndpoint` enables direct form submission where supported. The public Contact page currently opens a prefilled email draft.

Open `/#admin` to sign in with an existing backend admin account and manage projects, images, or the profile. The backend uses an HTTP session and CSRF protection.
