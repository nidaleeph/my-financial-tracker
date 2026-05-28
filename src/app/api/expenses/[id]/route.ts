import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { expenses, expenseSplits } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toExpense, toSplit } from '@/lib/adapters';
import { getExpense, normalizeSplits, ownsLiquid } from '@/lib/db/queries';

interface Ctx {
  params: { id: string };
}

export async function GET(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const row = await getExpense(userId, params.id);
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(row);
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const patch: Record<string, unknown> = {};
    if (typeof body.label === 'string') patch.label = body.label;
    if (body.amount != null) patch.amount = String(Number(body.amount) || 0);
    if (typeof body.cadence === 'string') patch.cadence = body.cadence;
    if (body.dayOfMonth != null) {
      const n = Math.floor(Number(body.dayOfMonth));
      if (Number.isFinite(n)) patch.dayOfMonth = Math.min(31, Math.max(1, n));
    }
    if (body.startDate !== undefined) patch.startDate = body.startDate || null;
    if (body.endDate !== undefined) patch.endDate = body.endDate || null;
    if (typeof body.category === 'string') patch.category = body.category;
    if (typeof body.icon === 'string') patch.icon = body.icon;
    if (typeof body.estimated === 'boolean') patch.estimated = body.estimated;

    const splits = body.splits !== undefined ? normalizeSplits(body.splits) : null;
    if (splits && splits.length > 0 && !(await ownsLiquid(userId, splits.map((s) => s.liquidId)))) {
      return NextResponse.json({ error: 'Unknown liquid account in splits' }, { status: 400 });
    }

    const result = await db.transaction(async (tx) => {
      let row;
      if (Object.keys(patch).length > 0) {
        [row] = await tx
          .update(expenses)
          .set(patch)
          .where(and(eq(expenses.userId, userId), eq(expenses.id, params.id)))
          .returning();
      } else {
        row = (
          await tx
            .select()
            .from(expenses)
            .where(and(eq(expenses.userId, userId), eq(expenses.id, params.id)))
            .limit(1)
        )[0];
      }
      if (!row) return { error: 'Not found', status: 404 as const };

      let splitRows: { id: string; liquidId: string; amount: string }[];
      if (splits !== null) {
        await tx.delete(expenseSplits).where(eq(expenseSplits.expenseId, params.id));
        if (splits.length > 0) {
          splitRows = await tx
            .insert(expenseSplits)
            .values(
              splits.map((s) => ({
                id: crypto.randomUUID(),
                expenseId: params.id,
                liquidId: s.liquidId,
                amount: String(s.amount),
              })),
            )
            .returning()
            .then((r) => r.map((x) => ({ id: x.id, liquidId: x.liquidId, amount: x.amount })));
        } else {
          splitRows = [];
        }
      } else {
        splitRows = await tx
          .select()
          .from(expenseSplits)
          .where(eq(expenseSplits.expenseId, params.id));
      }
      return { row, splitRows };
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(toExpense(result.row, result.splitRows.map(toSplit)));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const rows = await db
      .delete(expenses)
      .where(and(eq(expenses.userId, userId), eq(expenses.id, params.id)))
      .returning({ id: expenses.id });
    if (rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
