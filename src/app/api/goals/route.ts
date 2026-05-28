import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { goals, goalContributions } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toGoal, toSplit } from '@/lib/adapters';
import { listGoals, normalizeSplits, ownsLiquid } from '@/lib/db/queries';

export async function GET() {
  try {
    const userId = await requireUserId();
    const rows = await listGoals(userId);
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
    const contribs = normalizeSplits(body.contributions);
    if (contribs.length > 0 && !(await ownsLiquid(userId, contribs.map((s) => s.liquidId)))) {
      return NextResponse.json(
        { error: 'Unknown liquid account in contributions' },
        { status: 400 },
      );
    }

    const id = crypto.randomUUID();
    const result = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(goals)
        .values({
          id,
          userId,
          label: String(body.label ?? '').trim(),
          kind: body.kind || 'saving',
          targetDate: String(body.targetDate),
          targetAmount: String(Number(body.targetAmount) || 0),
          savedAmount: String(Number(body.savedAmount) || 0),
          priority: body.priority || 'medium',
          icon: body.icon || 'target',
        })
        .returning();
      let contribRows: { id: string; liquidId: string; amount: string }[] = [];
      if (contribs.length > 0) {
        contribRows = await tx
          .insert(goalContributions)
          .values(
            contribs.map((c) => ({
              id: crypto.randomUUID(),
              goalId: id,
              liquidId: c.liquidId,
              amount: String(c.amount),
            })),
          )
          .returning()
          .then((r) => r.map((x) => ({ id: x.id, liquidId: x.liquidId, amount: x.amount })));
      }
      return { row, contribRows };
    });

    return NextResponse.json(toGoal(result.row, result.contribRows.map(toSplit)), {
      status: 201,
    });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
