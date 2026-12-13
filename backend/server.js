
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
    res.send("MediFlowX Backend is Running Successfully!");
});

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/hospital", hospitalRoutes);

// Server Port
const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`MediFlowX Server running on port ${PORT}`);
    });
};

startServer();
