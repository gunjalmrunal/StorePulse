
const express = require("express");

const {
    verifyToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    getAllStoresForUser,
    submitOrUpdateRating,
    updatePassword
} = require("../controllers/userController");

const router = express.Router();

// Normal User views, searches and sorts stores
router.get(
    "/stores",
    verifyToken,
    authorizeRoles("USER"),
    getAllStoresForUser
);

// Normal User submits or updates a store rating
router.post(
    "/stores/:storeId/rating",
    verifyToken,
    authorizeRoles("USER"),
    submitOrUpdateRating
);

// Normal User updates password
router.put(
    "/change-password",
    verifyToken,
    authorizeRoles("USER"),
    updatePassword
);

module.exports = router;
