import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatabaseUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return undefined;

  try {
    const url = new URL(rawUrl);
    if (url.hostname.includes('.neon.tech')) {
      if (!url.hostname.includes('-pooler.')) {
        url.hostname = url.hostname.replace(/^([^.]+)\./, '$1-pooler.');
        url.searchParams.set('pgbouncer', 'true');
      }
      if (!url.searchParams.has('connect_timeout')) {
        url.searchParams.set('connect_timeout', '30');
      }
      if (!url.searchParams.has('pool_timeout')) {
        url.searchParams.set('pool_timeout', '30');
      }
      return url.toString();
    }
  } catch {
    return rawUrl;
  }

  return rawUrl;
}

const databaseUrl = getDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(
    databaseUrl ? { datasources: { db: { url: databaseUrl } } } : undefined
  );

globalForPrisma.prisma = prisma;
