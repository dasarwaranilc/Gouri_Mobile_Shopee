require("dotenv").config();
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
const INITIAL_DATA = {
    stock: [],
    accessories: [],
    bills: [],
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
                INSERT INTO shop_state (id, data)
                VALUES (1, $1::jsonb)
                ON CONFLICT (id) DO NOTHING
            `, [JSON.stringify(INITIAL_DATA)]);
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
        Array.isArray(data.bills) &&
        Array.isArray(data.cash) &&
        (data.accessories === undefined || Array.isArray(data.accessories)) &&
        (data.catalogue === undefined || Array.isArray(data.catalogue)) &&
        (data.openingBalance === undefined || Number.isFinite(Number(data.openingBalance)));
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
        const result = await pool.query(
            "SELECT data, revision FROM shop_state WHERE id = 1"
        );
        res.json({ data: result.rows[0].data, revision: result.rows[0].revision });
    } catch (error) {
        console.error("Could not load shop data:", error.message);
        jsonError(res, 500, "Could not load shop data.");
    }
});

app.put("/api/data", requireLogin, async (req, res) => {
    const { data, revision } = req.body || {};
    if (!isShopData(data)) return jsonError(res, 400, "The shop data format is invalid.");
    if (!Number.isSafeInteger(revision) || revision < 0) {
        return jsonError(res, 400, "A valid database revision is required.");
    }

    try {
        await ensureStorage();
        const updated = await pool.query(
            `UPDATE shop_state
             SET data = $1::jsonb, revision = revision + 1, updated_at = NOW()
             WHERE id = 1 AND revision = $2
             RETURNING revision`,
            [JSON.stringify(data), revision]
        );
        if (!updated.rowCount) {
            const current = await pool.query("SELECT revision FROM shop_state WHERE id = 1");
            return res.status(409).json({
                error: "The shop data changed on another device. Refresh before saving again.",
                revision: current.rows[0].revision
            });
        }
        res.json({ revision: updated.rows[0].revision });
    } catch (error) {
        console.error("Could not save shop data:", error.message);
        jsonError(res, 500, "Could not save shop data.");
    }
});

app.get("/api/catalogue", requireLogin, async (req, res) => {
    try {
        await ensureStorage();
        const result = await pool.query(
            "SELECT COALESCE(data->'catalogue', '[]'::jsonb) AS entries FROM shop_state WHERE id = 1"
        );
        res.json({ entries: result.rows[0].entries });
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
            typeof entry.ram === "string" &&
            typeof entry.rom === "string"
        );
    if (!validEntries) return jsonError(res, 400, "The mobile catalogue format is invalid.");

    try {
        await ensureStorage();
        const result = await pool.query(
            `UPDATE shop_state
             SET data = jsonb_set(data, '{catalogue}', $1::jsonb, true),
                 updated_at = NOW()
             WHERE id = 1
             RETURNING data->'catalogue' AS entries`,
            [JSON.stringify(entries)]
        );
        res.json({ entries: result.rows[0].entries });
    } catch (error) {
        console.error("Could not save mobile catalogue:", error.message);
        jsonError(res, 500, "Could not save mobile catalogue.");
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
app.listen(PORT, () => {
    console.log(`Gouri Mobile Shopee API is running on port ${PORT}`);
});
