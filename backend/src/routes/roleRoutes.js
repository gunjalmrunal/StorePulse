
const express = require("express");

const {
    verifyToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Admin-only test route
router.get(
    "/admin",
    verifyToken,
    authorizeRoles("ADMIN"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Admin!"
        });
    }
);

// Normal User-only test route
router.get(
    "/user",
    verifyToken,
    authorizeRoles("USER"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Normal User!"
        });
    }
);

// Store Owner-only test route
router.get(
    "/store-owner",
    verifyToken,
    authorizeRoles("STORE_OWNER"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Store Owner!"
        });
    }
);

module.exports = router;
