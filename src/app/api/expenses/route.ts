import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { expenses, expenseSplits } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toExpense, toSplit } from '@/lib/adapters';
import { listExpenses, normalizeSplits, ownsLiquid } from '@/lib/db/queries';

const clampDay = (v: unknown): number => {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return 31;
  return Math.min(31, Math.max(1, n));
};

export async function GET() {
  try {
    const userId = await requireUserId();
    const rows = await listExpenses(userId);
    return NextResponse.json(rows);
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const splits = normalizeSplits(body.splits);
    if (splits.length > 0 && !(await ownsLiquid(userId, splits.map((s) => s.liquidId)))) {
      return NextResponse.json({ error: 'Unknown liquid account in splits' }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const result = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(expenses)
        .values({
          id,
          userId,
          label: String(body.label ?? '').trim(),
          amount: String(Number(body.amount) || 0),
          cadence: body.cadence || 'monthly',
          dayOfMonth: clampDay(body.dayOfMonth),
          startDate: body.startDate || null,
          endDate: body.endDate || null,
          category: body.category || 'other',
          icon: body.icon || 'dot',
          estimated: !!body.estimated,
        })
        .returning();
      let splitRows: { id: string; liquidId: string; amount: string }[] = [];
      if (splits.length > 0) {
        splitRows = await tx
          .insert(expenseSplits)
          .values(
            splits.map((s) => ({
              id: crypto.randomUUID(),
              expenseId: id,
              liquidId: s.liquidId,
              amount: String(s.amount),
            })),
          )
          .returning()
          .then((r) => r.map((x) => ({ id: x.id, liquidId: x.liquidId, amount: x.amount })));
      }
      return { row, splitRows };
    });

    return NextResponse.json(toExpense(result.row, result.splitRows.map(toSplit)), {
      status: 201,
    });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
