import { PrismaClient } from '@prisma/client'
import { randomUUID } from 'crypto'
import { hash } from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting database seeding...')

  // Clear existing data
  await prisma.userAnalytics.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.order.deleteMany()
  await prisma.trade.deleteMany()
  await prisma.user.deleteMany()

  // Create 3 test users (one per tier)
  const users = await prisma.user.createManyAndReturn({
    data: [
      {
        email: 'free.user@example.com',
        passwordHash: await hash('password123', 12),
        firstName: 'Free',
        lastName: 'User',
        subscriptionTier: 'FREE',
        kycStatus: 'VERIFIED',
        balance: 1000.00,
      },
      {
        email: 'pro.user@example.com',
        passwordHash: await hash('password123', 12),
        firstName: 'Pro',
        lastName: 'User',
        subscriptionTier: 'PRO',
        kycStatus: 'VERIFIED',
        balance: 5000.00,
      },
      {
        email: 'premium.user@example.com',
        passwordHash: await hash('password123', 12),
        firstName: 'Premium',
        lastName: 'User',
        subscriptionTier: 'PREMIUM',
        kycStatus: 'VERIFIED',
        balance: 10000.00,
      },
    ],
  })

  console.log(`Created ${users.length} users`)

  // Create 10 sample trades per user
  const pairs = ['BTC/USD', 'ETH/USD', 'EUR/USD', 'GBP/USD', 'USD/JPY']
  const tradeTypes = ['BUY', 'SELL'] as const

  const trades: any[] = []

  for (const user of users) {
    for (let i = 0; i < 10; i++) {
      const pair = pairs[Math.floor(Math.random() * pairs.length)]
      const type = tradeTypes[Math.floor(Math.random() * tradeTypes.length)]
      const amount = parseFloat((Math.random() * 5 + 1).toFixed(4)) // 1-6 units
      const entryPrice = parseFloat((Math.random() * 100 + 50).toFixed(2)) // $50-150

      // Generate realistic trade data
      const exitPrice = type === 'BUY'
        ? entryPrice * (1 + (Math.random() * 0.2 - 0.1)) // -10% to +10%
        : entryPrice * (1 - (Math.random() * 0.2 - 0.1)) // -10% to +10%

      const pnl = (exitPrice - entryPrice) * amount * (type === 'BUY' ? 1 : -1)

      trades.push({
        id: randomUUID(),
        userId: user.id,
        pair,
        type,
        amount,
        entryPrice,
        exitPrice: parseFloat(exitPrice.toFixed(2)),
        stopLoss: type === 'BUY'
          ? parseFloat((entryPrice * 0.95).toFixed(2)) // 5% stop loss
          : parseFloat((entryPrice * 1.05).toFixed(2)), // 5% stop loss
        takeProfit: type === 'BUY'
          ? parseFloat((entryPrice * 1.1).toFixed(2)) // 10% take profit
          : parseFloat((entryPrice * 0.9).toFixed(2)), // 10% take profit
        status: Math.random() > 0.3 ? 'CLOSED' : 'OPEN', // 70% closed, 30% open
        pnl: parseFloat(pnl.toFixed(2)),
        openedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Last 7 days
        closedAt: Math.random() > 0.3
          ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
          : null,
      })
    }
  }

  const createdTrades = await prisma.trade.createManyAndReturn({
    data: trades,
  })

  console.log(`Created ${createdTrades.length} trades`)

  // Create sample transaction history
  const transactions: any[] = []

  for (const user of users) {
    // Deposit transactions
    for (let i = 0; i < 3; i++) {
      transactions.push({
        id: randomUUID(),
        userId: user.id,
        type: 'DEPOSIT',
        amount: parseFloat((Math.random() * 1000 + 500).toFixed(2)), // $500-1500
        currency: user.subscriptionTier === 'PREMIUM' ? 'USD' : 'PHP',
        status: 'COMPLETED',
        provider: Math.random() > 0.5 ? 'GCASH' : 'MASTERCARD',
        externalRef: `ref_${randomUUID()}`,
        metadata: {},
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Last 30 days
        completedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000 + 1000),
      })
    }

    // Withdrawal transactions
    for (let i = 0; i < 2; i++) {
      transactions.push({
        id: randomUUID(),
        userId: user.id,
        type: 'WITHDRAWAL',
        amount: parseFloat((Math.random() * 500 + 100).toFixed(2)), // $100-600
        currency: user.subscriptionTier === 'PREMIUM' ? 'USD' : 'PHP',
        status: Math.random() > 0.8 ? 'FAILED' : 'COMPLETED', // 20% fail rate
        provider: Math.random() > 0.5 ? 'GCASH' : 'MASTERCARD',
        externalRef: `ref_${randomUUID()}`,
        metadata: {},
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Last 30 days
        completedAt: Math.random() > 0.8
          ? null
          : new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000 + 1000),
      })
    }

    // Fee transactions
    transactions.push({
      id: randomUUID(),
      userId: user.id,
      type: 'FEE',
      amount: parseFloat((Math.random() * 50 + 10).toFixed(2)), // $10-60
      currency: 'USD',
      status: 'COMPLETED',
      provider: 'INTERNAL',
      externalRef: null,
      metadata: { feeType: 'subscription' },
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Last 30 days
      completedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000 + 1000),
    })
  }

  const createdTransactions = await prisma.transaction.createManyAndReturn({
    data: transactions,
  })

  console.log(`Created ${createdTransactions.length} transactions`)

  // Create sample user analytics (last 30 days)
  const analytics: any[] = []

  for (const user of users) {
    for (let daysAgo = 0; daysAgo < 30; daysAgo++) {
      const date = new Date()
      date.setDate(date.getDate() - daysAgo)

      analytics.push({
        id: randomUUID(),
        userId: user.id,
        timeframe: 'DAILY',
        totalTrades: Math.floor(Math.random() * 5),
        winCount: Math.floor(Math.random() * 5),
        lossCount: Math.floor(Math.random() * 5),
        winRate: parseFloat((Math.random() * 100).toFixed(2)),
        totalPnl: parseFloat((Math.random() * 200 - 100).toFixed(2)), // -100 to +100
        bestTrade: parseFloat((Math.random() * 100).toFixed(2)),
        worstTrade: parseFloat((Math.random() * -100).toFixed(2)),
        calculatedAt: date,
      })
    }
  }

  const createdAnalytics = await prisma.userAnalytics.createManyAndReturn({
    data: analytics,
  })

  console.log(`Created ${createdAnalytics.length} analytics records`)

  console.log('Database seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })