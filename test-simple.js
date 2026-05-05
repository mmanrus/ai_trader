const { PrismaClient } = require('@prisma/client');

// Hardcode the connection string for testing
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://user:pass@localhost:5432/trading_platform"
    }
  }
});

async function testConnection() {
  console.log('Testing database connection...');

  try {
    await prisma.$connect();
    console.log('✅ Connected to database successfully!');

    // Test a simple query
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('PostgreSQL version:', result[0].version);

    // Test a simple query on User table
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);

  } catch (error) {
    console.error('❌ Failed to connect to database:');
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();