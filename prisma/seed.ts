import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash("Admin@123", 10)

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Super Admin",
      role: "ADMIN",
      password,
    },
  })

  console.log("✅ Admin user created: admin@example.com / Admin@123")
}

main()
  .catch((e) => {
    console.error("cannot create",e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
