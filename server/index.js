const express = require("express")
const cors = require("cors")
const path = require('path')
require("dotenv").config()

require("./db_connect")

const Router = require("./routes/index")
const app = express()

var whitelist = [
    'http://localhost:3000',
    'http://localhost:8000',
    'http://localhost:4000',
    'http://localhost:5000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:8000',
    'http://127.0.0.1:3001',
    'https://healthcareapp-72a4.onrender.com'
]

var corsOptions = {
    origin: function (origin, callback) {
        if (!origin || whitelist.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
            callback(null, true)
        } else {
            callback(new Error('CORS Error: You are not authorized to access this API'))
        }
    },
    credentials: true
}

app.use(cors(corsOptions))
app.use(express.json())
app.use("/public", express.static("public"))
app.use("/api", Router)

// index.js — add this alongside the existing /public route
app.use("/invoices", express.static(path.join(__dirname, "public/invoices")))

// Serve React frontend
app.use("", express.static(path.join(__dirname, "admin/build")))
app.get("/{*path}", (req, res) => {                  // ✅ FIXED: was "*"
    res.sendFile(path.join(__dirname, "admin/build", "index.html"))
})

// Global error handling middleware (handles Multer errors, CORS errors, etc.)
app.use((err, req, res, next) => {
    console.error("Express Error:", {
        name: err.name,
        message: err.message,
        field: err.field,
        url: req.originalUrl,
        method: req.method
    });
    if (err.name === "MulterError") {
        return res.status(400).json({
            result: "Fail",
            reason: `File upload error: ${err.message}${err.field ? ` on field '${err.field}'` : ""}`
        });
    }
    res.status(500).json({
        result: "Fail",
        reason: err.message || "Internal Server Error"
    });
});

let port = process.env.PORT || 8000
app.listen(port, () => {
    console.log(`🚀 Server is running at http://localhost:${port}`)
})