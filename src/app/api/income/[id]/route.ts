import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { incomeSources, incomeSplits } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toIncome, toSplit } from '@/lib/adapters';
import { getIncome, normalizeSplits, ownsLiquid } from '@/lib/db/queries';

interface Ctx {
  params: { id: string };
}

export async function GET(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const row = await getIncome(userId, params.id);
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
    if (typeof body.category === 'string') patch.category = body.category;
    if (body.startDate !== undefined) patch.startDate = body.startDate || null;
    if (body.endDate !== undefined) patch.endDate = body.endDate || null;
    if (body.note !== undefined) patch.note = body.note || null;

    const splits = body.splits !== undefined ? normalizeSplits(body.splits) : null;
    if (splits && splits.length > 0 && !(await ownsLiquid(userId, splits.map((s) => s.liquidId)))) {
      return NextResponse.json({ error: 'Unknown liquid account in splits' }, { status: 400 });
    }

    const result = await db.transaction(async (tx) => {
      let row;
      if (Object.keys(patch).length > 0) {
        [row] = await tx
          .update(incomeSources)
          .set(patch)
          .where(and(eq(incomeSources.userId, userId), eq(incomeSources.id, params.id)))
          .returning();
      } else {
        row = (
          await tx
            .select()
            .from(incomeSources)
            .where(and(eq(incomeSources.userId, userId), eq(incomeSources.id, params.id)))
            .limit(1)
        )[0];
      }
      if (!row) return { error: 'Not found', status: 404 as const };

      let splitRows: { id: string; liquidId: string; amount: string }[];
      if (splits !== null) {
        await tx.delete(incomeSplits).where(eq(incomeSplits.incomeId, params.id));
        if (splits.length > 0) {
          splitRows = await tx
            .insert(incomeSplits)
            .values(
              splits.map((s) => ({
                id: crypto.randomUUID(),
                incomeId: params.id,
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
          .from(incomeSplits)
          .where(eq(incomeSplits.incomeId, params.id));
      }
      return { row, splitRows };
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(toIncome(result.row, result.splitRows.map(toSplit)));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const rows = await db
      .delete(incomeSources)
      .where(and(eq(incomeSources.userId, userId), eq(incomeSources.id, params.id)))
      .returning({ id: incomeSources.id });
    if (rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
