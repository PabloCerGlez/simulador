/**
 * Prisma Client Singleton
 *
 * This module ensures a single instance of PrismaClient is used
 * throughout the application, preventing connection exhaustion
 * in development with hot reloading.
 */

import { PrismaClient } from '@prisma/client';

// Extend global type to include prisma
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

/**
 * Initialize Prisma Client
 * In development, use global variable to persist across hot reloads
 * In production, create a new instance
 */
export const prisma = global.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}
