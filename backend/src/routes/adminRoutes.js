
const express = require("express");

const {
    verifyToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    getDashboardStats,
    createUser,
    createStore,
    getAllStores,
    getAllUsers,
    getUserDetails
} = require("../controllers/adminController");

const router = express.Router();

// Admin Dashboard
router.get(
    "/dashboard",
    verifyToken,
    authorizeRoles("ADMIN"),
    getDashboardStats
);

// Admin creates users
router.post(
    "/users",
    verifyToken,
    authorizeRoles("ADMIN"),
    createUser
);

// Admin creates stores
router.post(
    "/stores",
    verifyToken,
    authorizeRoles("ADMIN"),
    createStore
);

// Admin views, searches and sorts stores
router.get(
    "/stores",
    verifyToken,
    authorizeRoles("ADMIN"),
    getAllStores
);

// Admin views, searches, filters and sorts users
router.get(
    "/users",
    verifyToken,
    authorizeRoles("ADMIN"),
    getAllUsers
);

// Admin views individual user details
router.get(
    "/users/:id",
    verifyToken,
    authorizeRoles("ADMIN"),
    getUserDetails
);

module.exports = router;
