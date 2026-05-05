const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://user:pass@ai_trader-postgres-1:5432/trading_platform'
    }
  }
});

async function test() {
  try {
    await prisma.$connect();
    console.log('Connected successfully!');
    const version = await prisma.$queryRaw`SELECT version()`;
    console.log('Version:', version[0].version);
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();