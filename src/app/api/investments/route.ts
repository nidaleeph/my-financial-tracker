import { NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/lib/db';
import { investments } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toInvestment } from '@/lib/adapters';

export async function GET() {
  try {
    const userId = await requireUserId();
    const rows = await db
      .select()
      .from(investments)
      .where(eq(investments.userId, userId))
      .orderBy(desc(investments.currentValue));
    return NextResponse.json(rows.map(toInvestment));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const id = crypto.randomUUID();
    const [row] = await db
      .insert(investments)
      .values({
        id,
        userId,
        label: String(body.label ?? '').trim(),
        currentValue: String(Number(body.currentValue) || 0),
        allocation: String(Number(body.allocation) || 0),
        ytd: String(Number(body.ytd) || 0),
        type: body.type || 'equity',
      })
      .returning();
    return NextResponse.json(toInvestment(row), { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
