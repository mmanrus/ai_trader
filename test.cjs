const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
async function main() {
  try {
    await prisma.$connect()
    console.log('Connected to database')
    const [version] = await prisma.$queryRaw`SELECT version()`
    console.log('Version:', version)
  } catch (e) {
    console.error('Connection error:', e)
  } finally {
    await prisma.$disconnect()
  }
}
main().catch(console.error)