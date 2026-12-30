require("dotenv").config();
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const INITIAL_MOBILE_MODELS = require("./mobile-models.seed.json");

const app = express();
const INITIAL_DATA = {
    stock: [],
    accessories: [],
    cash: [],
    catalogue: [],
    openingBalance: 0
};
const TOKEN_LIFETIME_SECONDS = 12 * 60 * 60;
let storageReady;

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "10mb" }));

async function ensureStorage() {
    if (!storageReady) {
        storageReady = (async () => {
            await pool.query(`
                CREATE TABLE IF NOT EXISTS shop_state (
                    id SMALLINT PRIMARY KEY CHECK (id = 1),
                    data JSONB NOT NULL,
                    revision INTEGER NOT NULL DEFAULT 0,
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            `);
            await pool.query(`
                CREATE TABLE IF NOT EXISTS bills (
                    bill_id TEXT PRIMARY KEY,
                    bill_data JSONB NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            `);
            await pool.query(`
                CREATE TABLE IF NOT EXISTS stock_items (
                    row_id BIGSERIAL PRIMARY KEY,
                    stock_data JSONB NOT NULL
                )
            `);
            await pool.query(`
                CREATE TABLE IF NOT EXISTS cash_entries (
                    row_id BIGSERIAL PRIMARY KEY,
                    cash_data JSONB NOT NULL
                )
            `);
            await pool.query(`
                INSERT INTO shop_state (id, data)
                VALUES (1, $1::jsonb)
                ON CONFLICT (id) DO NOTHING
            `, [JSON.stringify(INITIAL_DATA)]);

            const legacyCatalogueColumns = await pool.query(`
                SELECT column_name
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name = 'mobile_catalogue'
            `);
            const hasLegacyCatalogueTable = legacyCatalogueColumns.rows.some(
                row => row.column_name === "entries"
            );
            const legacyCatalogueSource = hasLegacyCatalogueTable
                ? `UNION ALL
                   SELECT item.value
                   FROM mobile_catalogue AS legacy
                   CROSS JOIN LATERAL jsonb_array_elements(
                       CASE
                           WHEN jsonb_typeof(legacy.entries) = 'array'
                               THEN legacy.entries
                           ELSE '[]'::jsonb
                       END
                   ) AS item(value)`
                : "";
            const catalogueSources = `
                SELECT item.value
                FROM shop_state AS state
                CROSS JOIN LATERAL jsonb_array_elements(
                    CASE
                        WHEN jsonb_typeof(state.data->'catalogue') = 'array'
                            THEN state.data->'catalogue'
                        ELSE '[]'::jsonb
                    END
                ) AS item(value)
                ${legacyCatalogueSource}
                UNION ALL
                SELECT item.value
                FROM jsonb_array_elements($1::jsonb) AS item(value)
            `;
            await pool.query(`
                CREATE TABLE IF NOT EXISTS mobile_models (
                    id BIGSERIAL PRIMARY KEY,
                    brand TEXT NOT NULL,
                    model TEXT NOT NULL,
                    ram TEXT NOT NULL DEFAULT '',
                    rom TEXT NOT NULL DEFAULT '',
                    network TEXT NOT NULL DEFAULT '',
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            `);
            await pool.query(`
                CREATE UNIQUE INDEX IF NOT EXISTS mobile_models_configuration_unique
                ON mobile_models (
                    LOWER(BTRIM(brand)),
                    LOWER(BTRIM(model)),
                    LOWER(BTRIM(ram)),
                    LOWER(BTRIM(rom))
                )
            `);
            await pool.query(`
                CREATE TABLE IF NOT EXISTS schema_migrations (
                    migration_key TEXT PRIMARY KEY,
                    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            `);

            const client = await pool.connect();
            try {
                await client.query("BEGIN");
                await client.query(
                    "SELECT pg_advisory_xact_lock(hashtext('gouri-mobile-shopee-schema-migrations'))"
                );
                const migration = await client.query(
                    `SELECT migration_key
                     FROM schema_migrations
                     WHERE migration_key = 'seed-mobile-catalogue-from-shop-state-v1'`
                );
                if (!migration.rowCount) {
                    await client.query(`
                        INSERT INTO mobile_models (brand, model, ram, rom, network)
                        SELECT DISTINCT
                            BTRIM(seed.value->>'brand'),
                            BTRIM(seed.value->>'model'),
                            COALESCE(BTRIM(seed.value->>'ram'), ''),
                            COALESCE(BTRIM(seed.value->>'rom'), ''),
                            COALESCE(BTRIM(seed.value->>'network'), '')
                        FROM (${catalogueSources}) AS seed(value)
                        WHERE NULLIF(BTRIM(seed.value->>'brand'), '') IS NOT NULL
                          AND NULLIF(BTRIM(seed.value->>'model'), '') IS NOT NULL
                        ON CONFLICT DO NOTHING
                    `, [JSON.stringify(INITIAL_MOBILE_MODELS)]);
                    const seedSource = await client.query(`
                        SELECT COUNT(*) AS count
                        FROM (${catalogueSources}) AS seed(value)
                        WHERE NULLIF(BTRIM(seed.value->>'brand'), '') IS NOT NULL
                          AND NULLIF(BTRIM(seed.value->>'model'), '') IS NOT NULL
                    `, [JSON.stringify(INITIAL_MOBILE_MODELS)]);
                    if (Number(seedSource.rows[0].count) > 0) {
                        await client.query(
                            `INSERT INTO schema_migrations (migration_key)
                             VALUES ('seed-mobile-catalogue-from-shop-state-v1')
                             ON CONFLICT (migration_key) DO NOTHING`
                        );
                    }
                }

                const billsMigration = await client.query(
                    `SELECT migration_key
                     FROM schema_migrations
                     WHERE migration_key = 'move-bills-to-bills-table-v1'`
                );
                if (!billsMigration.rowCount) {
                    const legacyBills = await client.query(`
                        SELECT
                            COUNT(*) AS count,
                            COUNT(*) FILTER (
                                WHERE jsonb_typeof(item.value) <> 'object'
                                   OR NULLIF(BTRIM(item.value->>'id'), '') IS NULL
                            ) AS invalid_count,
                            COUNT(*) - COUNT(DISTINCT item.value->>'id') AS duplicate_count
                        FROM shop_state AS state
                        CROSS JOIN LATERAL jsonb_array_elements(
                            CASE
                                WHEN jsonb_typeof(state.data->'bills') = 'array'
                                    THEN state.data->'bills'
                                ELSE '[]'::jsonb
                            END
                        ) AS item(value)
                        WHERE state.id = 1
                    `);
                    if (Number(legacyBills.rows[0].invalid_count) > 0 ||
                        Number(legacyBills.rows[0].duplicate_count) > 0) {
                        throw new Error("Cannot migrate bills because stored bills have missing or duplicate IDs.");
                    }
                    await client.query(`
                        INSERT INTO bills (bill_id, bill_data)
                        SELECT item.value->>'id', item.value
                        FROM shop_state AS state
                        CROSS JOIN LATERAL jsonb_array_elements(
                            CASE
                                WHEN jsonb_typeof(state.data->'bills') = 'array'
                                    THEN state.data->'bills'
                                ELSE '[]'::jsonb
                            END
                        ) AS item(value)
                        WHERE state.id = 1
                        ON CONFLICT (bill_id) DO NOTHING
                    `);
                    await client.query(
                        `UPDATE shop_state
                         SET data = data - 'bills',
                             revision = revision + 1,
                             updated_at = NOW()
                         WHERE id = 1 AND data ? 'bills'`
                    );
                    await client.query(
                        `INSERT INTO schema_migrations (migration_key)
                         VALUES ('move-bills-to-bills-table-v1')
                         ON CONFLICT (migration_key) DO NOTHING`
                    );
                }

                const recordsMigration = await client.query(
                    `SELECT migration_key
                     FROM schema_migrations
                     WHERE migration_key = 'move-stock-cash-catalogue-to-dedicated-tables-v1'`
                );
                if (!recordsMigration.rowCount) {
                    const storedArrays = await client.query(`
                        SELECT
                            (data ? 'stock' AND jsonb_typeof(data->'stock') <> 'array') AS invalid_stock,
                            (data ? 'cash' AND jsonb_typeof(data->'cash') <> 'array') AS invalid_cash,
                            (data ? 'catalogue' AND jsonb_typeof(data->'catalogue') <> 'array') AS invalid_catalogue
                        FROM shop_state
                        WHERE id = 1
                    `);
                    const storedState = storedArrays.rows[0];
                    if (storedState.invalid_stock || storedState.invalid_cash || storedState.invalid_catalogue) {
                        throw new Error("Cannot migrate stock, cash, or catalogue because a stored collection is not an array.");
                    }

                    await client.query(`
                        INSERT INTO mobile_models (brand, model, ram, rom, network)
                        SELECT DISTINCT
                            BTRIM(item.value->>'brand'),
                            BTRIM(item.value->>'model'),
                            COALESCE(BTRIM(item.value->>'ram'), ''),
                            COALESCE(BTRIM(item.value->>'rom'), ''),
                            COALESCE(BTRIM(item.value->>'network'), '')
                        FROM shop_state AS state
                        CROSS JOIN LATERAL jsonb_array_elements(
                            CASE
                                WHEN jsonb_typeof(state.data->'catalogue') = 'array'
                                    THEN state.data->'catalogue'
                                ELSE '[]'::jsonb
                            END
                        ) AS item(value)
                        WHERE state.id = 1
                          AND NULLIF(BTRIM(item.value->>'brand'), '') IS NOT NULL
                          AND NULLIF(BTRIM(item.value->>'model'), '') IS NOT NULL
                        ON CONFLICT DO NOTHING
                    `);
                    await client.query(`
                        INSERT INTO stock_items (stock_data)
                        SELECT item.value
                        FROM shop_state AS state
                        CROSS JOIN LATERAL jsonb_array_elements(
                            CASE
                                WHEN jsonb_typeof(state.data->'stock') = 'array'
                                    THEN state.data->'stock'
                                ELSE '[]'::jsonb
                            END
                        ) WITH ORDINALITY AS item(value, position)
                        WHERE state.id = 1
                        ORDER BY item.position
                    `);
                    await client.query(`
                        INSERT INTO cash_entries (cash_data)
                        SELECT item.value
                        FROM shop_state AS state
                        CROSS JOIN LATERAL jsonb_array_elements(
                            CASE
                                WHEN jsonb_typeof(state.data->'cash') = 'array'
                                    THEN state.data->'cash'
                                ELSE '[]'::jsonb
                            END
                        ) WITH ORDINALITY AS item(value, position)
                        WHERE state.id = 1
                        ORDER BY item.position
                    `);
                    await client.query(
                        `UPDATE shop_state
                         SET data = data - 'stock' - 'cash' - 'catalogue',
                             revision = revision + 1,
                             updated_at = NOW()
                         WHERE id = 1
                           AND (data ? 'stock' OR data ? 'cash' OR data ? 'catalogue')`
                    );
                    await client.query(
                        `INSERT INTO schema_migrations (migration_key)
                         VALUES ('move-stock-cash-catalogue-to-dedicated-tables-v1')
                         ON CONFLICT (migration_key) DO NOTHING`
                    );
                }
                await client.query("COMMIT");
            } catch (error) {
                await client.query("ROLLBACK");
                throw error;
            } finally {
                client.release();
            }
        })().catch(error => {
            storageReady = undefined;
            throw error;
        });
    }
    return storageReady;
}

function jsonError(res, status, message) {
    return res.status(status).json({ error: message });
}

function createToken(password) {
    const expiresAt = Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS;
    const payload = Buffer.from(JSON.stringify({ expiresAt })).toString("base64url");
    const signature = crypto.createHmac("sha256", password).update(payload).digest("base64url");
    return `${payload}.${signature}`;
}

function isValidToken(token, password) {
    if (typeof token !== "string") return false;
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra) return false;

    let suppliedSignature;
    let tokenData;
    try {
        suppliedSignature = Buffer.from(signature, "base64url");
        tokenData = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    } catch {
        return false;
    }

    const expectedSignature = crypto.createHmac("sha256", password).update(payload).digest();
    if (suppliedSignature.length !== expectedSignature.length ||
        !crypto.timingSafeEqual(suppliedSignature, expectedSignature)) return false;
    return Number.isInteger(tokenData.expiresAt) &&
        tokenData.expiresAt > Math.floor(Date.now() / 1000);
}

function requireLogin(req, res, next) {
    const password = process.env.SHOP_PASSWORD;
    const authorization = req.get("authorization") || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!password || !isValidToken(token, password)) {
        return jsonError(res, 401, "Please connect using the shop password.");
    }
    next();
}

function isShopData(data) {
    return data !== null &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Array.isArray(data.stock) &&
        Array.isArray(data.cash) &&
        (data.accessories === undefined || Array.isArray(data.accessories)) &&
        (data.bills === undefined || Array.isArray(data.bills)) &&
        (data.catalogue === undefined || Array.isArray(data.catalogue)) &&
        (data.openingBalance === undefined || Number.isFinite(Number(data.openingBalance)));
}

function isBillList(bills) {
    if (!Array.isArray(bills)) return false;
    const ids = bills.map(bill =>
        bill && typeof bill.id === "string" ? bill.id.trim() : ""
    );
    return ids.every(Boolean) && new Set(ids).size === ids.length;
}

app.get("/", (req, res) => {
    res.json({ service: "Gouri Mobile Shopee API", health: "/api/health" });
});

app.post("/api/login", (req, res) => {
    const configuredPassword = process.env.SHOP_PASSWORD;
    if (!configuredPassword) {
        return jsonError(res, 503, "The shop password has not been configured on the API server.");
    }

    const suppliedPassword = typeof req.body?.password === "string" ? req.body.password : "";
    const supplied = Buffer.from(suppliedPassword);
    const expected = Buffer.from(configuredPassword);
    const matches = supplied.length === expected.length &&
        crypto.timingSafeEqual(supplied, expected);
    if (!matches) return jsonError(res, 401, "The shop password is incorrect.");

    res.json({ token: createToken(configuredPassword), expiresIn: TOKEN_LIFETIME_SECONDS });
});

app.post("/api/logout", requireLogin, (req, res) => {
    res.json({ loggedOut: true });
});

app.get("/api/data", requireLogin, async (req, res) => {
    try {
        await ensureStorage();
        const client = await pool.connect();
        try {
            await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
            const stateResult = await client.query("SELECT data, revision FROM shop_state WHERE id = 1");
            const stockResult = await client.query("SELECT stock_data FROM stock_items ORDER BY row_id");
            const cashResult = await client.query("SELECT cash_data FROM cash_entries ORDER BY row_id");
            const catalogueResult = await client.query(
                "SELECT brand, model, ram, rom, network FROM mobile_models ORDER BY brand, model, ram, rom"
            );
            const billsResult = await client.query(
                "SELECT bill_data FROM bills ORDER BY created_at, bill_id"
            );
            await client.query("COMMIT");
            const state = stateResult.rows[0];
            res.json({
                data: {
                    ...state.data,
                    stock: stockResult.rows.map(row => row.stock_data),
                    cash: cashResult.rows.map(row => row.cash_data),
                    catalogue: catalogueResult.rows
                },
                bills: billsResult.rows.map(row => row.bill_data),
                revision: state.revision
            });
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error("Could not load shop data:", error.message);
        jsonError(res, 500, "Could not load shop data.");
    }
});

app.put("/api/data", requireLogin, async (req, res) => {
    const requestBody = req.body || {};
    const { data, revision } = requestBody;
    const bills = Object.prototype.hasOwnProperty.call(requestBody, "bills")
        ? requestBody.bills
        : data?.bills;
    if (!isShopData(data)) return jsonError(res, 400, "The shop data format is invalid.");
    if (!isBillList(bills)) return jsonError(res, 400, "Bills must have unique, non-empty IDs.");
    if (!Number.isSafeInteger(revision) || revision < 0) {
        return jsonError(res, 400, "A valid database revision is required.");
    }

    try {
        await ensureStorage();
        const shopData = { ...data };
        delete shopData.bills;
        delete shopData.stock;
        delete shopData.cash;
        delete shopData.catalogue;
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const updated = await client.query(
                `UPDATE shop_state
                 SET data = $1::jsonb, revision = revision + 1, updated_at = NOW()
                 WHERE id = 1 AND revision = $2
                 RETURNING revision`,
                [JSON.stringify(shopData), revision]
            );
            if (!updated.rowCount) {
                const current = await client.query("SELECT revision FROM shop_state WHERE id = 1");
                await client.query("ROLLBACK");
                return res.status(409).json({
                    error: "The shop data changed on another device. Refresh before saving again.",
                    revision: current.rows[0].revision
                });
            }
            await client.query("DELETE FROM bills");
            await client.query("DELETE FROM stock_items");
            await client.query("DELETE FROM cash_entries");
            if (bills.length) {
                await client.query(`
                    INSERT INTO bills (bill_id, bill_data)
                    SELECT item.value->>'id', item.value
                    FROM jsonb_array_elements($1::jsonb) AS item(value)
                `, [JSON.stringify(bills)]);
            }
            if (data.stock.length) {
                await client.query(`
                    INSERT INTO stock_items (stock_data)
                    SELECT item.value
                    FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY AS item(value, position)
                    ORDER BY item.position
                `, [JSON.stringify(data.stock)]);
            }
            if (data.cash.length) {
                await client.query(`
                    INSERT INTO cash_entries (cash_data)
                    SELECT item.value
                    FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY AS item(value, position)
                    ORDER BY item.position
                `, [JSON.stringify(data.cash)]);
            }
            await client.query("COMMIT");
            res.json({ revision: updated.rows[0].revision });
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error("Could not save shop data:", error.message);
        jsonError(res, 500, "Could not save shop data.");
    }
});

app.get("/api/catalogue", requireLogin, async (req, res) => {
    try {
        await ensureStorage();
        const result = await pool.query(
            "SELECT brand, model, ram, rom, network FROM mobile_models ORDER BY brand, model, ram, rom"
        );
        res.json({ entries: result.rows });
    } catch (error) {
        console.error("Could not load mobile catalogue:", error.message);
        jsonError(res, 500, "Could not load mobile catalogue.");
    }
});

app.put("/api/catalogue", requireLogin, async (req, res) => {
    const entries = req.body?.entries;
    const validEntries = Array.isArray(entries) &&
        entries.length <= 10000 &&
        entries.every(entry =>
            entry &&
            typeof entry.brand === "string" &&
            typeof entry.model === "string" &&
            (entry.ram === undefined || typeof entry.ram === "string") &&
            (entry.rom === undefined || typeof entry.rom === "string") &&
            (entry.network === undefined || typeof entry.network === "string")
        );
    if (!validEntries) return jsonError(res, 400, "The mobile catalogue format is invalid.");

    try {
        await ensureStorage();
        const normalizedEntries = entries.map(entry => ({
            brand: entry.brand.trim(),
            model: entry.model.trim(),
            ram: String(entry.ram || "").trim(),
            rom: String(entry.rom || "").trim(),
            network: String(entry.network || "").trim()
        }));
        const keys = normalizedEntries.map(entry =>
            [entry.brand, entry.model, entry.ram, entry.rom]
                .map(value => value.toLowerCase())
                .join("|")
        );
        if (new Set(keys).size !== keys.length ||
            normalizedEntries.some(entry => !entry.brand || !entry.model)) {
            return jsonError(res, 400, "Catalogue entries must have unique brand and model configurations.");
        }

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await client.query("DELETE FROM mobile_models");
            if (normalizedEntries.length) {
                await client.query(
                    `INSERT INTO mobile_models (brand, model, ram, rom, network)
                     SELECT brand, model, ram, rom, network
                     FROM jsonb_to_recordset($1::jsonb) AS entry(
                         brand TEXT, model TEXT, ram TEXT, rom TEXT, network TEXT
                     )`,
                    [JSON.stringify(normalizedEntries)]
                );
            }
            await client.query("COMMIT");
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
        const result = await pool.query(
            "SELECT brand, model, ram, rom, network FROM mobile_models ORDER BY brand, model, ram, rom"
        );
        res.json({ entries: result.rows });
    } catch (error) {
        console.error("Could not save mobile catalogue:", error.message);
        jsonError(res, 500, "Could not save mobile catalogue.");
    }
});

app.post("/api/catalogue", requireLogin, async (req, res) => {
    const entry = req.body?.entry;
    const validEntry = entry &&
        typeof entry.brand === "string" &&
        typeof entry.model === "string" &&
        typeof entry.ram === "string" &&
        typeof entry.rom === "string" &&
        (entry.network === undefined || typeof entry.network === "string");
    if (!validEntry) return jsonError(res, 400, "A valid mobile model is required.");

    const normalizedEntry = {
        brand: entry.brand.trim(),
        model: entry.model.trim(),
        ram: entry.ram.trim(),
        rom: entry.rom.trim(),
        network: String(entry.network || "").trim()
    };
    if (!normalizedEntry.brand || !normalizedEntry.model ||
        !normalizedEntry.ram || !normalizedEntry.rom) {
        return jsonError(res, 400, "Brand, model, RAM, and ROM are required.");
    }

    try {
        await ensureStorage();
        const inserted = await pool.query(
            `INSERT INTO mobile_models (brand, model, ram, rom, network)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT DO NOTHING
             RETURNING brand, model, ram, rom, network`,
            [
                normalizedEntry.brand,
                normalizedEntry.model,
                normalizedEntry.ram,
                normalizedEntry.rom,
                normalizedEntry.network
            ]
        );
        if (!inserted.rowCount) {
            return jsonError(res, 409, "This model configuration is already in the database catalogue.");
        }
        const catalogue = await pool.query(
            "SELECT brand, model, ram, rom, network FROM mobile_models ORDER BY brand, model, ram, rom"
        );
        res.status(201).json({ entry: inserted.rows[0], entries: catalogue.rows });
    } catch (error) {
        console.error("Could not add mobile model:", error.message);
        jsonError(res, 500, "Could not add mobile model.");
    }
});

app.get("/api/inventory", requireLogin, async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM inventory");
        res.json(result.rows);
    } catch (error) {
        console.error("Could not load legacy inventory:", error.message);
        jsonError(res, 500, "Could not load inventory.");
    }
});

app.get("/api/inventory/:id", requireLogin, async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM inventory WHERE id = $1", [req.params.id]);
        if (result.rows.length === 0) return jsonError(res, 404, "Data not found.");
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Could not load legacy inventory item:", error.message);
        jsonError(res, 500, "Could not load inventory item.");
    }
});

app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "healthy" });
    } catch (error) {
        console.error("Health check failed:", error.message);
        jsonError(res, 500, "The database is unavailable.");
    }
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Gouri Mobile Shopee API is running on port ${PORT}`);
    });
}

module.exports = { app, ensureStorage };
