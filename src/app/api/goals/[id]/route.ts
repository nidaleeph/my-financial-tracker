import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { goals, goalBreakdown, goalContributions } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toGoal, toBreakdown, toSplit } from '@/lib/adapters';
import { getGoal, normalizeSplits, ownsLiquid } from '@/lib/db/queries';

interface Ctx {
  params: { id: string };
}

interface BreakdownInput {
  label: string;
  amount: number;
  status: string;
  sortOrder: number;
}

function normalizeBreakdown(raw: unknown): BreakdownInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((b, i) => ({
      label: String((b as { label?: string })?.label ?? '').trim(),
      amount: Number((b as { amount?: number })?.amount ?? 0),
      status: String((b as { status?: string })?.status ?? 'planned'),
      sortOrder: Number((b as { sortOrder?: number })?.sortOrder ?? i),
    }))
    .filter((b) => b.label && Number.isFinite(b.amount));
}

export async function GET(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const goal = await getGoal(userId, params.id);
    if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const url = new URL(req.url);
    if (url.searchParams.get('breakdown')) {
      const bs = await db
        .select()
        .from(goalBreakdown)
        .where(eq(goalBreakdown.goalId, params.id))
        .orderBy(goalBreakdown.sortOrder);
      return NextResponse.json({ goal, breakdown: bs.map(toBreakdown) });
    }
    return NextResponse.json({ goal });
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
    if (typeof body.kind === 'string') patch.kind = body.kind;
    if (typeof body.targetDate === 'string') patch.targetDate = body.targetDate;
    if (body.targetAmount != null) patch.targetAmount = String(Number(body.targetAmount) || 0);
    if (body.savedAmount != null) patch.savedAmount = String(Number(body.savedAmount) || 0);
    if (typeof body.priority === 'string') patch.priority = body.priority;
    if (typeof body.icon === 'string') patch.icon = body.icon;

    const contribs = body.contributions !== undefined ? normalizeSplits(body.contributions) : null;
    if (
      contribs &&
      contribs.length > 0 &&
      !(await ownsLiquid(userId, contribs.map((c) => c.liquidId)))
    ) {
      return NextResponse.json(
        { error: 'Unknown liquid account in contributions' },
        { status: 400 },
      );
    }

    const breakdownInput =
      body.breakdown !== undefined ? normalizeBreakdown(body.breakdown) : null;

    const result = await db.transaction(async (tx) => {
      let row;
      if (Object.keys(patch).length > 0) {
        [row] = await tx
          .update(goals)
          .set(patch)
          .where(and(eq(goals.userId, userId), eq(goals.id, params.id)))
          .returning();
      } else {
        row = (
          await tx
            .select()
            .from(goals)
            .where(and(eq(goals.userId, userId), eq(goals.id, params.id)))
            .limit(1)
        )[0];
      }
      if (!row) return { error: 'Not found', status: 404 as const };

      let contribRows: { id: string; liquidId: string; amount: string }[];
      if (contribs !== null) {
        await tx.delete(goalContributions).where(eq(goalContributions.goalId, params.id));
        if (contribs.length > 0) {
          contribRows = await tx
            .insert(goalContributions)
            .values(
              contribs.map((c) => ({
                id: crypto.randomUUID(),
                goalId: params.id,
                liquidId: c.liquidId,
                amount: String(c.amount),
              })),
            )
            .returning()
            .then((r) => r.map((x) => ({ id: x.id, liquidId: x.liquidId, amount: x.amount })));
        } else {
          contribRows = [];
        }
      } else {
        contribRows = await tx
          .select()
          .from(goalContributions)
          .where(eq(goalContributions.goalId, params.id));
      }

      // Breakdown: transactional replace if provided
      if (breakdownInput !== null) {
        await tx.delete(goalBreakdown).where(eq(goalBreakdown.goalId, params.id));
        if (breakdownInput.length > 0) {
          await tx.insert(goalBreakdown).values(
            breakdownInput.map((b, i) => ({
              id: crypto.randomUUID(),
              goalId: params.id,
              label: b.label,
              amount: String(b.amount),
              status: b.status,
              sortOrder: b.sortOrder ?? i,
            })),
          );
        }
      }

      return { row, contribRows };
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(toGoal(result.row, result.contribRows.map(toSplit)));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const rows = await db
      .delete(goals)
      .where(and(eq(goals.userId, userId), eq(goals.id, params.id)))
      .returning({ id: goals.id });
    if (rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
