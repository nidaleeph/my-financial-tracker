import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { goals, goalBreakdown } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toBreakdown } from '@/lib/adapters';

interface Ctx {
  params: { id: string; bid: string };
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

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    if (!(await ensureGoalOwned(userId, params.id))) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const body = await req.json();
    const patch: Record<string, unknown> = {};
    if (typeof body.label === 'string') patch.label = body.label;
    if (body.amount != null) patch.amount = String(Number(body.amount) || 0);
    if (typeof body.status === 'string') patch.status = body.status;
    if (body.sortOrder != null) patch.sortOrder = Number(body.sortOrder);

    const [row] = await db
      .update(goalBreakdown)
      .set(patch)
      .where(and(eq(goalBreakdown.goalId, params.id), eq(goalBreakdown.id, params.bid)))
      .returning();
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(toBreakdown(row));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    if (!(await ensureGoalOwned(userId, params.id))) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const rows = await db
      .delete(goalBreakdown)
      .where(and(eq(goalBreakdown.goalId, params.id), eq(goalBreakdown.id, params.bid)))
      .returning({ id: goalBreakdown.id });
    if (rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
