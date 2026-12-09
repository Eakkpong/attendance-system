import { NextResponse } from 'next/server';
import net from 'net';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const rawUrl = process.env.DATABASE_URL || '';
  let host = '';
  let paramKeys: string[] = [];
  try {
    const u = new URL(rawUrl);
    host = u.hostname;
    paramKeys = Array.from(u.searchParams.keys());
  } catch {
    host = 'INVALID_URL';
  }

  // Test raw TCP to port 5432
  const tcpResult = await new Promise<{ ok: boolean; ms: number; error?: string }>((resolve) => {
    const start = Date.now();
    const socket = net.createConnection({ host, port: 5432, timeout: 5000 });
    socket.on('connect', () => {
      socket.destroy();
      resolve({ ok: true, ms: Date.now() - start });
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve({ ok: false, ms: Date.now() - start, error: 'TCP_TIMEOUT' });
    });
    socket.on('error', (err) => {
      socket.destroy();
      resolve({ ok: false, ms: Date.now() - start, error: err.message });
    });
  });

  // Test Prisma query
  const prismaStart = Date.now();
  let prismaResult: { ok: boolean; ms: number; error?: string; code?: string };
  try {
    await prisma.$queryRaw`SELECT 1`;
    prismaResult = { ok: true, ms: Date.now() - prismaStart };
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string };
    prismaResult = {
      ok: false,
      ms: Date.now() - prismaStart,
      code: e.code,
      error: e.message?.slice(0, 300),
    };
  }

  return NextResponse.json({
    region: process.env.VERCEL_REGION || 'unknown',
    host,
    paramKeys,
    tcp5432: tcpResult,
    prisma: prismaResult,
  });
}
