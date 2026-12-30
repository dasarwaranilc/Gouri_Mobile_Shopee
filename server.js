require("dotenv").config();
const express = require("express");
const app = express();
const pool = require("./db");
const path = require("path");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/inventory", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM inventory");   
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

app.get("/api/inventory/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("SELECT * FROM inventory WHERE id = $1", [id]);
        if (result.rows.length === 0) {
            return res.status(404).send("Data not found");
        }
        res.json(result.rows[0]);
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

app.get("/api/health", (req, res) => {
    try {
        pool.query("SELECT 1", (err, result) => {
            if (err) {
                console.error(err.message);
                res.status(500).send("Server Error");
            } else {
                res.status(200).send("Server is healthy");
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
