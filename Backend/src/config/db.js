const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

async function connectPrisma() {
  await prisma.$connect();
  logger.info('Prisma connected');
}

async function disconnectPrisma() {
  await prisma.$disconnect();
}

module.exports = { prisma, connectPrisma, disconnectPrisma };
