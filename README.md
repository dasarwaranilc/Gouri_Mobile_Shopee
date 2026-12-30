# Gouri Mobile Shopee

The project has two separately deployable Node.js services:

- `server.js` is the Express API. It stores shop state, mobile stock, cash entries, mobile models, and bills in PostgreSQL.
- `frontend-server.js` serves the frontend. The root `index.html` is the dashboard entry point, and the remaining pages and shared assets live in `App/`.

## Backend deployment

Deploy the repository root as a Node.js Web Service using `npm start`. Configure these environment variables on the API host:

- `DATABASE_URL`: PostgreSQL connection string.
- `SHOP_PASSWORD`: shared password required to access shop data.
- `PORT`: optional; the host normally provides this automatically.

The API creates its `shop_state`, `stock_items`, `cash_entries`, `mobile_models`, and `bills` tables on first use. One-time migrations move existing stock, cash, and bill records out of `shop_state`, and seed `mobile_models` from `mobile-models.seed.json`, existing `shop_state.data.catalogue` entries, and the legacy JSON `mobile_catalogue` table. Data requests use a short-lived bearer token issued by `POST /api/login`; shop-state, stock, cash, and bill updates are saved atomically with a revision to prevent one device overwriting changes from another. The health endpoint is `GET /api/health`.

The mobile model catalogue is now read from and written to the dedicated `mobile_models` table. It no longer depends on an Inventory Excel file.

## Frontend deployment

Deploy the repository root as a second Node.js Web Service using `npm run start:frontend`. The frontend service serves the root `index.html` and the pages/assets in `App/`. Configure this as a separate service from the backend API.

The frontend API URL is configured by `API_BASE_URL` near the top of `App/app.js`. Change it only if the backend URL changes. The first connection prompts for the `SHOP_PASSWORD` configured on the backend.

For local development, run `npm start` for the backend and `npm run start:frontend` for the frontend in separate terminals. The frontend defaults to port `3001` locally; Render supplies `PORT` when deployed.
