require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

/**
 * =========================
 * Server configuration
 * =========================
 */
const PORT = Number(process.env.PORT) || 3000;

/**
 * =========================
 * Postgres connection pool
 * =========================
 */
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

/**
 * Verify DB connectivity on startup
 * (fail fast if DB is unreachable)
 */
pool
  .query("SELECT 1")
  .then(() => console.log("Connected to Postgres"))
  .catch((err) => {
    console.error("Postgres connection failed:", err.message);
    process.exit(1);
  });

/**
 * =========================
 * Middleware
 * =========================
 */
app.use(cors());
app.use(bodyParser.json());

/**
 * =========================
 * Routes
 * =========================
 */

// Create message
app.post("/api/message", async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Text required" });
  }

  try {
    await pool.query(
      "INSERT INTO messages (text) VALUES ($1)",
      [text]
    );
    res.json({ status: "saved" });
  } catch (err) {
    console.error("Insert failed:", err.message);
    res.status(500).json({ error: "DB insert failed" });
  }
});

// Fetch messages
app.get("/api/messages", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, text FROM messages ORDER BY id DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Read failed:", err.message);
    res.status(500).json({ error: "DB read failed" });
  }
});
app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

app.get("/ready", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).send("OK");
  } catch (err) {
    res.status(500).send("DB NOT READY");
  }
});


/**
 * =========================
 * Start server
 * =========================
 */
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});
