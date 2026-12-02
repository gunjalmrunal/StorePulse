
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function createAdmin() {
    try {
        const {
            ADMIN_NAME,
            ADMIN_EMAIL,
            ADMIN_PASSWORD,
            ADMIN_ADDRESS
        } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL ||
            !ADMIN_PASSWORD || !ADMIN_ADDRESS) {
            throw new Error("Admin environment variables are missing");
        }

        const existingAdmin = await prisma.user.findUnique({
            where: { email: ADMIN_EMAIL }
        });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            ADMIN_PASSWORD,
            10
        );

        const admin = await prisma.user.create({
            data: {
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                address: ADMIN_ADDRESS,
                role: "ADMIN"
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });

        console.log("Admin account created successfully:");
        console.log(admin);

    } catch (error) {
        console.error("Admin creation failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

createAdmin();
