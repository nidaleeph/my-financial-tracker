import { NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/lib/db';
import { liquidAccounts } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toLiquid } from '@/lib/adapters';

export async function GET() {
  try {
    const userId = await requireUserId();
    const rows = await db
      .select()
      .from(liquidAccounts)
      .where(eq(liquidAccounts.userId, userId))
      .orderBy(desc(liquidAccounts.amount));
    return NextResponse.json(rows.map(toLiquid));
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
      .insert(liquidAccounts)
      .values({
        id,
        userId,
        label: String(body.label ?? '').trim(),
        amount: String(Number(body.amount) || 0),
        type: body.type || 'bank',
        icon: body.icon || 'wallet',
      })
      .returning();
    return NextResponse.json(toLiquid(row), { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
