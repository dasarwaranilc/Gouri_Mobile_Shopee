# Gouri Mobile Shopee

The project has two separately deployable parts:

- `server.js` is the Express API. It stores the complete shop state and mobile catalogue in PostgreSQL.
- `App/` is the standalone static frontend. It calls the deployed API at `https://gouri-mobile-shopee.onrender.com`.

## Backend deployment

Deploy the repository root as a Node.js service. Configure these environment variables on the API host:

- `DATABASE_URL`: PostgreSQL connection string.
- `SHOP_PASSWORD`: shared password required to access shop data.
- `PORT`: optional; the host normally provides this automatically.

The API creates its `shop_state` table on first use. Data requests use a short-lived bearer token issued by `POST /api/login`; shop state updates include a revision to prevent one device overwriting changes from another. The health endpoint is `GET /api/health`.

## Frontend deployment

Deploy the contents of `App/` as a separate static site (for example, using a static hosting service). Open `index.html` from an HTTP(S) static host; the other pages are linked from the app navigation. Do not copy the frontend into the backend service: it is intentionally hosted separately.

The frontend API URL is configured by `API_BASE_URL` near the top of `App/app.js`. Change it only if the backend URL changes. The first connection prompts for the `SHOP_PASSWORD` configured on the backend.
