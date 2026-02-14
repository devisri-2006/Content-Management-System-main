const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const pool = require("./db"); // Ensure db.js uses mysql2/promise

const app = express();

// --- 1. MIDDLEWARE ---
app.use(express.json());
app.use(cors());
app.use(express.static(__dirname)); // Serves your page.html and style.css

// --- 2. UPLOADS DIRECTORY ---
const UPLOAD_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
app.use("/uploads", express.static(UPLOAD_DIR));

// --- 3. DATABASE CONNECTION CHECK ---
pool.getConnection()
    .then(conn => {
        console.log("✅ DATABASE CONNECTED SUCCESSFULLY");
        conn.release();
    })
    .catch(err => {
        console.error("❌ DATABASE ERROR:", err.message);
    });

// --- 4. ROUTES ---

// Main Page Route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "page.html"));
});

// Login Route
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const [rows] = await pool.query(
            "SELECT email, role, username, department FROM users WHERE email=? AND password=?",
            [email, password]
        );
        if (rows.length > 0) res.json(rows[0]);
        else res.status(401).send("Invalid Login");
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// Content Route (To show posts)
app.get("/content", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM contents ORDER BY created_at DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).send("Error fetching content");
    }
});

// --- 5. SERVER STARTUP WITH SMART PORT FIX ---
let PORT = 4000;

function startServer(p) {
    const server = app.listen(p, () => {
        console.log("\n" + "=".repeat(45));
        console.log(`🚀 CMS SERVER IS LIVE!`);
        console.log(`🔗 LINK: http://localhost:${p}`);
        console.log("=".repeat(45) + "\n");
    });

    server.on('error', (e) => {
        if (e.code === 'EADDRINUSE') {
            console.log(`⚠️  Port ${p} is busy, trying Port ${p + 1}...`);
            startServer(p + 1); // Automatically moves to next port if 4000 is busy
        }
    });
}

startServer(PORT);