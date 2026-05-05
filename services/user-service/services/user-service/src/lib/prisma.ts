import { PrismaClient } from '@prisma/client'

// Create a single PrismaClient instance for the service
export const prisma = new PrismaClient()

// Connect to database on startup
prisma.$connect()
  .then(() => {
    console.log('User Service: Connected to PostgreSQL database')
  })
  .catch((error) => {
    console.error('User Service: Failed to connect to database:', error)
    process.exit(1)
  })

export default prisma