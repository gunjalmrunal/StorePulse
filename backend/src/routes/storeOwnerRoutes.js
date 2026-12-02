const express = require("express");

const {
    verifyToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    getStoreOwnerDashboard,
    getStoreOwnerRatings
} = require("../controllers/storeOwnerController");


const router = express.Router();

router.get(
    "/dashboard",
    verifyToken,
    authorizeRoles("STORE_OWNER"),
    getStoreOwnerDashboard
);



// Store Owner Customer Ratings
router.get(
    "/ratings",
    verifyToken,
    authorizeRoles("STORE_OWNER"),
    getStoreOwnerRatings
);

module.exports = router;
