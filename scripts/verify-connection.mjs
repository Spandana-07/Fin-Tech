import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log("--- DATABASE CONNECTION DIAGNOSTIC ---");
    console.log("DATABASE_URL:", process.env.DATABASE_URL);

    try {
        console.log("Attempting to connect to database...");
        await prisma.$connect();
        console.log("✅ Successfully connected to the database.");

        const userCount = await prisma.user.count();
        console.log(`✅ Database is reachable. Total users: ${userCount}`);
    } catch (error) {
        console.error("❌ Failed to connect to the database.");
        console.error("Error details:", error.message);

        if (error.message.includes("Can't reach database server")) {
            console.log("\nPossible causes:");
            console.log("1. The database server is not running.");
            console.log("2. The DATABASE_URL in .env is incorrect (wrong port, host, or credentials).");
            console.log("3. A firewall is blocking the connection.");
        }
    } finally {
        await prisma.$disconnect();
    }
}

main();
