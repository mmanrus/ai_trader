require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  console.log('Testing database connection...');
  console.log('DATABASE_URL:', process.env.DATABASE_URL);

  const prisma = new PrismaClient();

  try {
    await prisma.$connect();
    console.log('✅ Connected to database successfully!');

    // Test a simple query
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('PostgreSQL version:', result[0].version);

  } catch (error) {
    console.error('❌ Failed to connect to database:');
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();