
const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");

// 1. Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const [totalUsers, totalStores, totalRatings] = await Promise.all([
            prisma.user.count(),
            prisma.store.count(),
            prisma.rating.count()
        ]);

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully",
            statistics: {
                totalUsers,
                totalStores,
                totalRatings
            }
        });
    } catch (error) {
        console.error("Dashboard error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard statistics"
        });
    }
};

// 2. Admin Creates Users
const createUser = async (req, res) => {
    try {
        const { name, email, address, password, role } = req.body;

        const allowedRoles = ["ADMIN", "USER", "STORE_OWNER"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role."
            });
        }

        if (
            !name || name.trim().length < 20 || name.trim().length > 60 ||
            !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !address || address.trim().length === 0 || address.trim().length > 400 ||
            !password || password.length < 8 || password.length > 16 ||
            !/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid user details. Check all input requirements."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                address: address.trim(),
                password: hashedPassword,
                role
            },
            select: {
                id: true,
                name: true,
                email: true,
                address: true,
                role: true,
                createdAt: true
            }
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully.",
            user: newUser
        });

    } catch (error) {
        console.error("Create user error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create user."
        });
    }
};

// 3. Admin Creates Stores
const createStore = async (req, res) => {
    try {
        const { name, email, address, ownerId } = req.body;

        if (
            !name || name.trim().length === 0 || name.trim().length > 100 ||
            !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !address || address.trim().length === 0 || address.trim().length > 400 ||
            !Number.isInteger(Number(ownerId)) || Number(ownerId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid store details."
            });
        }

        const owner = await prisma.user.findUnique({
            where: { id: Number(ownerId) }
        });

        if (!owner || owner.role !== "STORE_OWNER") {
            return res.status(400).json({
                success: false,
                message: "Invalid Store Owner ID."
            });
        }

        const store = await prisma.store.create({
            data: {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                address: address.trim(),
                ownerId: Number(ownerId)
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        return res.status(201).json({
            success: true,
            message: "Store created successfully.",
            store
        });

    } catch (error) {
        console.error("Create store error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create store."
        });
    }
};

// 4. Admin Views, Searches and Sorts Stores
const getAllStores = async (req, res) => {
    try {
        const {
            search = "",
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedSortFields = ["name", "email", "address", "rating"];

        if (
            !allowedSortFields.includes(sortBy) ||
            !["asc", "desc"].includes(order)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting parameters."
            });
        }

        const stores = await prisma.store.findMany({
            where: {
                OR: [
                    {
                        name: {
                            contains: search,
                            mode: "insensitive"
                        }
                    },
                    {
                        address: {
                            contains: search,
                            mode: "insensitive"
                        }
                    }
                ]
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                ratings: {
                    select: {
                        score: true
                    }
                }
            }
        });

        const formattedStores = stores.map(store => {
            const totalRatings = store.ratings.length;

            const averageRating = totalRatings > 0
                ? Number((
                    store.ratings.reduce(
                        (sum, rating) => sum + rating.score, 0
                    ) / totalRatings
                ).toFixed(1))
                : 0;

            return {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
                owner: store.owner,
                averageRating,
                totalRatings
            };
        });

        formattedStores.sort((a, b) => {
            const first = sortBy === "rating" ? a.averageRating : a[sortBy];
            const second = sortBy === "rating" ? b.averageRating : b[sortBy];

            if (typeof first === "number") {
                return order === "asc" ? first - second : second - first;
            }

            return order === "asc"
                ? String(first).localeCompare(String(second))
                : String(second).localeCompare(String(first));
        });

        return res.status(200).json({
            success: true,
            totalStores: formattedStores.length,
            stores: formattedStores
        });

    } catch (error) {
        console.error("Get stores error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve stores."
        });
    }
};

// 5. Admin Views, Searches, Filters and Sorts Users
const getAllUsers = async (req, res) => {
    try {
        const {
            search = "",
            role,
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedSortFields = ["name", "email", "role"];
        const allowedRoles = ["ADMIN", "USER", "STORE_OWNER"];

        if (
            !allowedSortFields.includes(sortBy) ||
            !["asc", "desc"].includes(order)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting parameters."
            });
        }

        if (role && !allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role filter."
            });
        }

        const users = await prisma.user.findMany({
            where: {
                AND: [
                    {
                        OR: [
                            {
                                name: {
                                    contains: search,
                                    mode: "insensitive"
                                }
                            },
                            {
                                email: {
                                    contains: search,
                                    mode: "insensitive"
                                }
                            }
                        ]
                    },
                    ...(role ? [{ role }] : [])
                ]
            },
            select: {
                id: true,
                name: true,
                email: true,
                address: true,
                role: true,
                createdAt: true
            }
        });

        users.sort((a, b) => {
            const first = a[sortBy];
            const second = b[sortBy];

            return order === "asc"
                ? String(first).localeCompare(String(second))
                : String(second).localeCompare(String(first));
        });

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        console.error("Get users error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve users."
        });
    }
};

// 6. Admin Views Individual User Details
const getUserDetails = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                address: true,
                role: true,
                createdAt: true,
                updatedAt: true,

                stores: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        address: true,
                        ratings: {
                            select: {
                                score: true
                            }
                        }
                    }
                },

                ratings: {
                    select: {
                        id: true,
                        score: true,
                        createdAt: true,
                        updatedAt: true,
                        store: {
                            select: {
                                id: true,
                                name: true,
                                address: true
                            }
                        }
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const formattedStores = user.stores.map(store => {
            const totalRatings = store.ratings.length;

            const averageRating = totalRatings > 0
                ? Number((
                    store.ratings.reduce(
                        (sum, rating) => sum + rating.score, 0
                    ) / totalRatings
                ).toFixed(1))
                : 0;

            return {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
                averageRating,
                totalRatings
            };
        });

        return res.status(200).json({
            success: true,
            message: "User details retrieved successfully.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                address: user.address,
                role: user.role,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                storesOwned: formattedStores,
                ratingsSubmitted: user.ratings
            }
        });

    } catch (error) {
        console.error("Get user details error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve user details."
        });
    }
};

module.exports = {
    getDashboardStats,
    createUser,
    createStore,
    getAllStores,
    getAllUsers,
    getUserDetails
};
