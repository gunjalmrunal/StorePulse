

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { verifyToken } = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/roles", require("./routes/roleRoutes"));

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/admin", require("./routes/adminRoutes"));

app.use("/api/user", require("./routes/userRoutes"));

app.use("/api/store-owner", require("./routes/storeOwnerRoutes"));

// Welcome API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to StorePulse API"
    });
});

// Protected API - ADD HERE
app.get("/api/protected", verifyToken, (req, res) => {
    res.json({
        success: true,
        message: "You accessed a protected API successfully!",
        user: req.user
    });
});

// Server configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`StorePulse server running on port ${PORT}`);
});


