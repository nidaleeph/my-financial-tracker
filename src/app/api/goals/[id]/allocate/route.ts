import { NextResponse } from 'next/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { goals, liquidAccounts } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toGoal, toLiquid } from '@/lib/adapters';
import { num } from '@/lib/types';

interface Ctx {
  params: { id: string };
}

// POST /api/goals/[id]/allocate
//   body: { amount: number, fromLiquidId: string }
// Moves money OUT of a liquid account INTO the goal's savedAmount, atomically.
// Net worth is unchanged — buckets just shift.
export async function POST(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const amount = Number(body.amount);
    const fromLiquidId = String(body.fromLiquidId ?? '');

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'amount must be > 0' }, { status: 400 });
    }
    if (!fromLiquidId) {
      return NextResponse.json({ error: 'fromLiquidId required' }, { status: 400 });
    }

    const result = await db.transaction(async (tx) => {
      // Lock + verify the goal belongs to this user
      const goal = (
        await tx
          .select()
          .from(goals)
          .where(and(eq(goals.userId, userId), eq(goals.id, params.id)))
          .limit(1)
      )[0];
      if (!goal) return { error: 'Goal not found', status: 404 as const };

      // Lock + verify the liquid account belongs to this user, has enough
      const liquid = (
        await tx
          .select()
          .from(liquidAccounts)
          .where(
            and(eq(liquidAccounts.userId, userId), eq(liquidAccounts.id, fromLiquidId)),
          )
          .limit(1)
      )[0];
      if (!liquid) return { error: 'Source account not found', status: 404 as const };

      if (num(liquid.amount) < amount) {
        return {
          error: `Insufficient funds in ${liquid.label} (has ₱${num(liquid.amount).toLocaleString()})`,
          status: 400 as const,
        };
      }

      const [updatedLiquid] = await tx
        .update(liquidAccounts)
        .set({ amount: sql`${liquidAccounts.amount} - ${String(amount)}` })
        .where(eq(liquidAccounts.id, fromLiquidId))
        .returning();

      const [updatedGoal] = await tx
        .update(goals)
        .set({ savedAmount: sql`${goals.savedAmount} + ${String(amount)}` })
        .where(eq(goals.id, params.id))
        .returning();

      return { goal: updatedGoal, liquid: updatedLiquid };
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({
      goal: toGoal(result.goal),
      liquid: toLiquid(result.liquid),
    });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
