import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    console.log("--- DB INSPECTION START ---");
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                password: true,
            }
        });

        console.log(`Total users: ${users.length}`);

        users.forEach(user => {
            const hasPassword = !!user.password;
            const isHashed = hasPassword && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'));
            console.log(`User: ${user.email}`);
            console.log(`  Hashed Password: ${isHashed}`);
            console.log(`  Raw Password Length: ${user.password?.length || 0}`);
            if (hasPassword && !isHashed) {
                console.warn(`  WARNING: Plain text or invalid hash detected for user ${user.email}`);
            }
        });

    } catch (error) {
        console.error("DB Inspection Error:", error);
    } finally {
        await prisma.$disconnect();
        console.log("--- DB INSPECTION END ---");
    }
}

main();
