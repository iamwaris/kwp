import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function test() {
  try {
    await prisma.$connect()
    console.log('✅ Prisma Client is working correctly!')
    
    // Test a simple query
    const users = await prisma.user.findMany()
    console.log('Users:', users)
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

test()