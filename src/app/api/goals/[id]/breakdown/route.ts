import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { goals, goalBreakdown } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toBreakdown } from '@/lib/adapters';

interface Ctx {
  params: { id: string };
}

async function ensureGoalOwned(userId: string, goalId: string) {
  const row = (
    await db
      .select({ id: goals.id })
      .from(goals)
      .where(and(eq(goals.userId, userId), eq(goals.id, goalId)))
      .limit(1)
  )[0];
  return !!row;
}

export async function GET(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    if (!(await ensureGoalOwned(userId, params.id))) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const rows = await db
      .select()
      .from(goalBreakdown)
      .where(eq(goalBreakdown.goalId, params.id))
      .orderBy(goalBreakdown.sortOrder);
    return NextResponse.json(rows.map(toBreakdown));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    if (!(await ensureGoalOwned(userId, params.id))) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const body = await req.json();
    const id = crypto.randomUUID();
    const [row] = await db
      .insert(goalBreakdown)
      .values({
        id,
        goalId: params.id,
        label: String(body.label ?? '').trim(),
        amount: String(Number(body.amount) || 0),
        status: body.status || 'planned',
        sortOrder: Number(body.sortOrder ?? 0),
      })
      .returning();
    return NextResponse.json(toBreakdown(row), { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
