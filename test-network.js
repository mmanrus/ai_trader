const { PrismaClient } = require('@prisma/client');

// Use the service name from docker-compose
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://user:pass@ai_trader-postgres-1:5432/trading_platform"
    }
  }
});

async function test() {
  try {
    await prisma.$connect();
    console.log('✅ Connected to database successfully!');
    const version = await prisma.$queryRaw`SELECT version()`;
    console.log('PostgreSQL version:', version[0].version);

    // Test a simple query
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);
  } catch (e) {
    console.error('❌ Failed to connect to database:');
    console.error(e.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();