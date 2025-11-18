import { config } from "dotenv";
import { PrismaClient } from "../app/generated/prisma/client";
import bcrypt from "bcrypt";

// Load environment variables from .env file
config();

const prisma = new PrismaClient();

async function main() {
  const email = "admin@cms.com";
  const password = "8126%$yqw!!2";
  const name = "admin cms";

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Check if admin user already exists
  const existingUser = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (existingUser) {
    console.log(`Admin user with email ${email} already exists. Updating...`);
    await prisma.adminUser.update({
      where: { email },
      data: {
        name,
        password: hashedPassword,
        role: "admin",
      },
    });
    console.log("Admin user updated successfully!");
  } else {
    // Create admin user
    const adminUser = await prisma.adminUser.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: "admin",
      },
    });
    console.log("Admin user created successfully:", adminUser);
  }
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

