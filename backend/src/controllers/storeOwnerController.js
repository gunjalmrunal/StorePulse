const prisma = require("../config/prisma");

// Store Owner Dashboard
const getStoreOwnerDashboard = async (req, res) => {
    try {
        const ownerId = req.user.userId;

        // Fetch only stores belonging to the logged-in owner
        const stores = await prisma.store.findMany({
            where: {
                ownerId: ownerId
            },
            include: {
                ratings: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    },
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });

        // Calculate dashboard statistics
        const formattedStores = stores.map((store) => {
            const totalRatings = store.ratings.length;

            const averageRating = totalRatings > 0
                ? Number((
                    store.ratings.reduce(
                        (sum, rating) => sum + rating.score,
                        0
                    ) / totalRatings
                ).toFixed(1))
                : 0;

            return {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
                averageRating,
                totalRatings,
                ratings: store.ratings.map((rating) => ({
                    ratingId: rating.id,
                    score: rating.score,
                    submittedAt: rating.createdAt,
                    user: rating.user
                }))
            };
        });

        const totalStores = formattedStores.length;

        const totalRatings = formattedStores.reduce(
            (sum, store) => sum + store.totalRatings,
            0
        );

        return res.status(200).json({
            success: true,
            message: "Store owner dashboard retrieved successfully",
            statistics: {
                totalStores,
                totalRatings
            },
            stores: formattedStores
        });

    } catch (error) {
        console.error("Store owner dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve store owner dashboard"
        });
    }
};



// Store Owner Views, Searches and Sorts Customer Ratings
const getStoreOwnerRatings = async (req, res) => {
    try {
        const ownerId = req.user.userId;

        const {
            search = "",
            sortBy = "date",
            order = "desc"
        } = req.query;

        // Validate sorting parameters
        const allowedSortFields = ["rating", "date"];

        if (
            !allowedSortFields.includes(sortBy) ||
            !["asc", "desc"].includes(order)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting parameters."
            });
        }

        // Fetch ratings only for stores owned by logged-in owner
        const ratings = await prisma.rating.findMany({
            where: {
                store: {
                    ownerId: ownerId
                },
                user: {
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
                }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                store: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy:
                sortBy === "rating"
                    ? { score: order }
                    : { createdAt: order }
        });

        return res.status(200).json({
            success: true,
            totalRatings: ratings.length,
            ratings: ratings.map((rating) => ({
                ratingId: rating.id,
                score: rating.score,
                submittedAt: rating.createdAt,
                user: rating.user,
                store: rating.store
            }))
        });

    } catch (error) {
        console.error("Get store owner ratings error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve customer ratings."
        });
    }
};



module.exports = {
    getStoreOwnerDashboard,
    getStoreOwnerRatings
};


