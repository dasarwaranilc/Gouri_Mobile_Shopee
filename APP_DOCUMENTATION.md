# Gouri Mobile Shopee — Business and Technical Guide

This document describes the current application, its business workflows, its API and data model, and how to deploy the frontend and backend as separate services.

## 1. Business overview

Gouri Mobile Shopee is a mobile-phone and accessories retail shop. The app supports day-to-day shop operations: tracking phone and accessory stock, creating customer bills, recording cash movements, and reviewing sales and stock reports.

### Shop profile

The following details are currently displayed by the app and on generated bills:

- **Business name:** Gouri Mobile Shopee
- **Address:** Mukramabad, TQ. Mukhed, Dist. Nanded
- **Proprietor:** Nikheel Ravindra Koyalkonde
- **Business phone:** 9527393222
- **Languages:** English and Marathi
- **Currency:** Indian rupees (INR)

Update the shop identity constants in `App/app.js` if these business details change.

### Main business workflows

1. **Maintain mobile stock:** Add phones with model, RAM/ROM, colour, the vendor/supplier they were obtained from, IMEI or serial number, purchase cost, selling price, and date added. Search stock, import it from CSV, and export a database copy.
2. **Maintain accessories:** Create and edit products with category, SKU/barcode, cost and selling prices, GST rate, supplier, current quantity, and reorder threshold. Filter by category, find low-stock items, and track discontinued products.
3. **Create customer bills:** Record customer and payment details, add phones and accessories, apply item-level and additional discounts, and include accessory GST. A completed sale removes billed phones from available stock and decreases accessory quantities.
4. **Share bills:** View or print a bill, download it as a PDF, or share the PDF using the device's native share sheet (for example, WhatsApp or email). If file sharing is unavailable, download the PDF and attach it manually. Sending is initiated by the user; the app does not automatically send messages.
5. **Track daily cash:** Set an opening balance and record money in or out, with payment mode, date, and particulars. Cash sales are included in the cash summary.
6. **Review and export reports:** View stock and sales summaries, export a full Excel backup, export report workbooks, and import a legacy Excel backup into an empty database.

The mobile model catalogue offers entries for Oppo, Vivo, Infinix, Motorola, Nokia, Realme, and Redmi. The accessory catalogue is maintained in `App/accessory-categories.js`.

## 2. Application layout

The repository contains two independent Node.js services:

| Component | Location | Responsibility |
| --- | --- | --- |
| Frontend service | `frontend-server.js` | Serves the root dashboard and the frontend HTML, styles, and scripts |
| Frontend pages/assets | `App/` | Shop pages, shared styling, browser-side workflows, and API calls |
| Backend API | `server.js` | Express routes, authentication, validation, and PostgreSQL access |
| PostgreSQL connection | `db.js` | Creates the `pg` connection pool using `DATABASE_URL` |
| Main frontend entry | `index.html` | Dashboard page served at the frontend service root |

The frontend and backend use separate Express entry points and should be deployed as separate services. The frontend server serves the repository-root `index.html` at `/` and `/index.html`; other frontend pages and assets are served from `App/`.

### Frontend pages

- `App/index.html` — dashboard with daily sales, stock, cash, recent bills, and quick actions
- `App/stock.html` — mobile inventory and model catalogue
- `App/accessories.html` — accessory inventory, categories, and low-stock filtering
- `App/billing.html` — customer bills and bill sharing
- `App/cash.html` — daily cash entries and opening balance
- `App/reports.html` — stock/sales reports, Excel backup and report downloads
- `App/styles.css` — responsive visual styling
- `App/app.js` — shared navigation, rendering, validation, exports, API client, and workflows

The browser UI is HTML, CSS, and JavaScript served by the frontend Node.js service. It does not require a frontend compilation/build step.

## 3. Backend API

### Service URLs

- **Production API base URL:** `https://gouri-mobile-shopee.onrender.com`
- **Health check:** `GET /api/health`
- **API root:** `GET /`

The frontend's API base URL is the `API_BASE_URL` constant near the top of `App/app.js`. Update it and redeploy the static frontend if the backend URL changes.

### Endpoints

Except for the health check, API root, and login, shop routes require an `Authorization: Bearer <token>` header.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Identifies the backend service and health path |
| `GET` | `/api/health` | Checks connectivity to PostgreSQL using `SELECT 1` |
| `POST` | `/api/login` | Checks the configured shop password and returns a signed token |
| `POST` | `/api/logout` | Authenticated logout acknowledgement; the browser removes its token |
| `GET` | `/api/data` | Returns shop data, separate stock/cash/catalogue/bill lists, and its current revision |
| `PUT` | `/api/data` | Saves shop data, stock, cash, and bills atomically if the supplied revision is current |
| `GET` | `/api/catalogue` | Returns all model entries from the dedicated database table |
| `POST` | `/api/catalogue` | Adds one model configuration; duplicate configurations return `409` |
| `PUT` | `/api/catalogue` | Replaces the catalogue, used by full legacy-backup import |
| `GET` | `/api/inventory` | Legacy authenticated endpoint querying an existing `inventory` table |
| `GET` | `/api/inventory/:id` | Legacy authenticated endpoint querying one row from `inventory` |

Login request:

```json
{ "password": "<SHOP_PASSWORD>" }
```

Successful login response:

```json
{ "token": "<signed-token>", "expiresIn": 43200 }
```

The token lifetime is 12 hours. It is stored by the frontend in the browser's `sessionStorage` and sent with authenticated requests. Logout removes the token from that browser; tokens already copied elsewhere remain valid until expiry or until the password is changed.

Shop data response:

```json
{
  "data": {
    "stock": [],
    "accessories": [],
    "cash": [],
    "catalogue": [],
    "openingBalance": 0
  },
  "bills": [],
  "revision": 0
}
```

Shop data update request:

```json
{
  "data": {
    "stock": [],
    "accessories": [],
    "cash": [],
    "catalogue": [],
    "openingBalance": 0
  },
  "bills": [],
  "revision": 0
}
```

The API keeps the existing frontend payload shape. `stock`, `cash`, and `catalogue` are returned inside `data`; bills are returned as a top-level `bills` array. The server persists mobile stock and cash entries as individual rows, bills as individual rows, and catalogue configurations in `mobile_models`. Full data saves update stock, cash, bills, the remaining shop state, and its revision atomically. Catalogue changes continue to use the dedicated catalogue routes. If another device has saved since the caller loaded data, the API returns HTTP `409`; refresh before trying again. Invalid payloads return HTTP `400`, missing or expired authentication returns `401`, and database failures return `500`.

Add-model requests use `{ "entry": { "brand": "...", "model": "...", "ram": "...", "rom": "..." } }`. Full catalogue replacement uses `{ "entries": [...] }`.

## 4. Data and persistence

The API creates the PostgreSQL tables on first use:

- `shop_state` stores one row (`id = 1`) containing:

  - `data JSONB` — accessories and opening balance
  - `revision INTEGER` — optimistic concurrency version
  - `updated_at TIMESTAMPTZ` — last successful full-state update time
- `stock_items` stores each mobile stock record in `stock_data JSONB`, with a row ID preserving list order.
- `cash_entries` stores each cash record in `cash_data JSONB`, with a row ID preserving list order.
- `mobile_models` stores each model configuration with `brand`, `model`, `ram`, `rom`, `network`, and a creation timestamp. A case/whitespace-insensitive unique index prevents duplicate brand/model/RAM/ROM combinations.
- `bills` stores one bill per row, keyed by `bill_id`, with the complete bill in `bill_data JSONB` and a database creation timestamp.
- `schema_migrations` records one-time bill, stock/cash, and catalogue migrations.

Stock, cash entries, bills, and mobile catalogue configurations are stored outside the `shop_state` JSON document and combined into the existing API payload when loaded. Accessories and the opening balance remain in `shop_state.data`.

On first backend initialization, migrations move existing bills, stock records, and cash entries out of `shop_state.data`, then remove those JSON keys in the same transaction. The stock and cash migration checks that stored values are arrays and keeps the original records and list order. Catalogue configurations are seeded into `mobile_models` from `mobile-models.seed.json` and the old JSON catalogue sources before the legacy `catalogue` key is removed. Each migration records a marker so it is not repeated. The initial JSON seed was extracted from the provided `All_Mobile_List.xlsx`. The Add Model form inserts directly into `mobile_models`; catalogue refresh reads that table and no longer reads or syncs `Inventory/All_Mobile_List.xlsx`.

The `PUT /api/catalogue` route is retained for importing a full legacy workbook; ordinary Add Model operations use `POST /api/catalogue`.

The legacy `/api/inventory` endpoints query a table named `inventory`. The current app's main workflows use `/api/data` and `/api/catalogue`; the current server code does not create the legacy `inventory` table.

### Backup and restore

- Use **Download Excel copy** for a workbook containing a database snapshot.
- Use **Download All Reports (Excel)** for report-oriented workbooks.
- The legacy Excel import is intended for an empty shop database.
- Also configure and periodically verify backups from Neon. A downloaded workbook is useful for shop-level exports, but does not replace a database-provider backup.

## 5. Configuration and secret handling

Configure these values in the Render service's environment settings:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string |
| `SHOP_PASSWORD` | Yes | Shared password used by the app's login screen |
| `PORT` | Provided by Render | HTTP port; the server falls back to `3000` for local development |

**Do not put the shop password or Neon connection string in this document, frontend code, GitHub, or other tracked files.** Set the privately supplied shop password as `SHOP_PASSWORD` in Render's environment settings. Use a unique, high-entropy password for production and rotate it if it is exposed. Changing it invalidates existing signed tokens.

The repository's `.gitignore` excludes `.env`. Keep local secrets in that ignored file only; do not commit it.

## 6. Database setup — Neon

1. Sign in to the [Neon dashboard](https://console.neon.tech/).
2. Create a Neon project and database for Gouri Mobile Shopee. Choose a region near the Render service where practical.
3. Copy a PostgreSQL connection string from the Neon project's connection details. Use Neon's pooled connection option for a typical web service, and ensure the URL requires TLS (`sslmode=require`).
4. Store the connection string as the Render `DATABASE_URL` environment variable. Treat it as a secret.
5. The first authenticated `/api/data` or `/api/catalogue` request creates and initializes the app tables, including the one-time seed from `mobile-models.seed.json` and any catalogue already stored in the old JSON catalogue or shop state. The Neon database role must be allowed to create tables, indexes, and write data.
6. Verify database connectivity at `https://gouri-mobile-shopee.onrender.com/api/health` after the API is deployed.

`db.js` configures the PostgreSQL client with SSL and `rejectUnauthorized: false`, suitable for the current hosted Neon connection setup. Review this setting if changing database providers or TLS requirements.

## 7. Backend deployment — Render

Use the [Render dashboard](https://dashboard.render.com/) to deploy the API as a **Web Service**:

1. Select **New → Web Service** and connect the GitHub repository: [`dasarwaranilc/Gouri_Mobile_Shopee`](https://github.com/dasarwaranilc/Gouri_Mobile_Shopee).
2. Select the `backend_api` branch.
3. Configure the repository root as the service's root directory.
4. Select the Node runtime. Use `npm ci` as the build command and `npm start` as the start command.
5. Add `DATABASE_URL` and `SHOP_PASSWORD` in the Render environment settings. Do not define a fixed `PORT`; Render supplies it.
6. Deploy the service and review its build/deploy logs.
7. Check the service's `/api/health` URL. A healthy response is JSON containing `"status":"healthy"`.

The backend's package start script runs `node server.js`. The service must have network access to Neon and a valid Neon connection string.

## 8. Frontend deployment

Deploy the frontend as a second **Web Service** from the same GitHub repository and branch:

1. Select the same repository and `backend_api` branch used by the API service.
2. Set the repository root as the service root directory.
3. Use `npm ci` as the build command and `npm run start:frontend` as the start command.
4. The service uses the root `index.html` as its dashboard entry and serves the remaining pages and assets from `App/`.
5. Confirm `API_BASE_URL` in `App/app.js` matches the deployed Render API URL.
6. Open the frontend over HTTPS, enter the shop password at the connection prompt, and verify that the database status changes to ready.

## 9. Local development

1. Check out the `backend_api` branch and install dependencies with `npm ci`.
2. Create a local `.env` file containing `DATABASE_URL` and `SHOP_PASSWORD`. Use the Neon connection string or a local PostgreSQL database.
3. Start the API from the repository root with `npm start`. It listens on `PORT`, or port `3000` if `PORT` is unset.
4. In a separate terminal, start the frontend Node.js service:

   ```powershell
   npm run start:frontend
   ```

5. Open `http://localhost:3001/` and connect using the configured shop password.

The frontend uses the deployed API URL by default. For local API development, change `API_BASE_URL` in `App/app.js` to the local backend address (for example, `http://localhost:3000`) and restore the production URL before committing/deploying. Both services use Render's `PORT` when hosted.

## 10. Operational notes and current limitations

- The frontend and backend are separate deployables and communicate over HTTPS in production.
- The Express API currently allows cross-origin requests from any origin (`Access-Control-Allow-Origin: *`) and does not use cookies; authenticated routes require a bearer token. Restrict CORS to the actual static-site origin when that hostname is finalized.
- The login endpoint does not currently implement rate limiting. Protect the shared password and consider adding rate limiting before broad public use.
- Logout removes the frontend token but does not maintain a server-side token revocation list.
- Accessories and the opening cash balance remain in a JSONB state row; mobile stock, cash entries, bills, and catalogue models use dedicated tables.
- The `/api/inventory` routes are retained for legacy compatibility and only work if an `inventory` table already exists.
- The frontend sends JSON API requests with a 10 MB body limit on the backend. Large imports/backups should be tested against that limit.
- The current `npm test` script is a placeholder and does not run an automated test suite.

## 11. Useful project references

- Repository: [`dasarwaranilc/Gouri_Mobile_Shopee`](https://github.com/dasarwaranilc/Gouri_Mobile_Shopee)
- Deployment branch: `backend_api`
- Frontend application: `App/`
- Backend entry point: `server.js`
- PostgreSQL connection: `db.js`
- API health: `https://gouri-mobile-shopee.onrender.com/api/health`
- Backend dashboard: [Render](https://dashboard.render.com/)
- Database dashboard: [Neon](https://console.neon.tech/)
