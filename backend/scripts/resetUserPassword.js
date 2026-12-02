const readline = require("readline");
const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

async function resetPassword() {
    try {
        const email = (await ask("Enter user email: "))
            .trim()
            .toLowerCase();

        const newPassword = await ask("Enter your new password: ");

        if (
            newPassword.length < 8 ||
            newPassword.length > 16 ||
            !/[A-Z]/.test(newPassword) ||
            !/[^A-Za-z0-9]/.test(newPassword)
        ) {
            throw new Error(
                "Password must be 8-16 characters with an uppercase letter and a special character."
            );
        }

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            throw new Error("User not found.");
        }
        //
        // if (user.role !== "USER") {
        //     throw new Error("This script is only for normal USER accounts.");
        // }

        if (user.role !== "STORE_OWNER") {
            throw new Error("This script is only for STORE_OWNER accounts.");
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });

        console.log("Password reset successfully!");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        await prisma.$disconnect();
    }
}

resetPassword();