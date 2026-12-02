
const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
// 1. Normal User Views, Searches and Sorts Stores
const getAllStoresForUser = async (req, res) => {
    try {
        const {
            search = "",
            sortBy = "name",
            order = "asc"
        } = req.query;

        const allowedSortFields = ["name", "rating"];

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
                ratings: {
                    select: {
                        score: true,
                        userId: true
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

            const myRating = store.ratings.find(
                rating => rating.userId === req.user.userId
            );

            return {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
                averageRating,
                totalRatings,
                myRating: myRating ? myRating.score : null
            };
        });

        formattedStores.sort((a, b) => {
            const first = sortBy === "rating"
                ? a.averageRating
                : a.name;

            const second = sortBy === "rating"
                ? b.averageRating
                : b.name;

            if (typeof first === "number") {
                return order === "asc"
                    ? first - second
                    : second - first;
            }

            return order === "asc"
                ? first.localeCompare(second)
                : second.localeCompare(first);
        });

        return res.status(200).json({
            success: true,
            totalStores: formattedStores.length,
            stores: formattedStores
        });

    } catch (error) {
        console.error("Get user stores error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve stores."
        });
    }
};





const submitOrUpdateRating = async (req, res) => {
    try {
        const storeId = Number(req.params.storeId);
        const { score } = req.body;
        const userId = req.user.userId;

        // Validate Store ID
        if (!Number.isInteger(storeId) || storeId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid store ID."
            });
        }

        // Validate rating score
        if (
            !Number.isInteger(score) ||
            score < 1 ||
            score > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5."
            });
        }

        // Check whether store exists
        const store = await prisma.store.findUnique({
            where: { id: storeId }
        });

        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Store not found."
            });
        }

        // Create or update the user's rating
        const rating = await prisma.rating.upsert({
            where: {
                userId_storeId: {
                    userId,
                    storeId
                }
            },
            update: {
                score
            },
            create: {
                userId,
                storeId,
                score
            }
        });

        return res.status(200).json({
            success: true,
            message: "Rating submitted or updated successfully.",
            rating
        });

    } catch (error) {
        console.error("Submit rating error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit rating."
        });
    }
};




const updatePassword = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (
            newPassword.length < 8 ||
            newPassword.length > 16 ||
            !/[A-Z]/.test(newPassword) ||
            !/[^A-Za-z0-9]/.test(newPassword)
        ) {
            return res.status(400).json({
                success: false,
                message: "New password must be 8-16 characters and contain at least one uppercase letter and one special character."
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword }
        });

        return res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });

    } catch (error) {
        console.error("Update password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update password."
        });
    }
};







module.exports = {
    getAllStoresForUser,
    submitOrUpdateRating,
    updatePassword
};
