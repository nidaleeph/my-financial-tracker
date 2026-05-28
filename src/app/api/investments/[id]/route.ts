import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { investments } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toInvestment } from '@/lib/adapters';

interface Ctx {
  params: { id: string };
}

export async function GET(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const row = (
      await db
        .select()
        .from(investments)
        .where(and(eq(investments.userId, userId), eq(investments.id, params.id)))
        .limit(1)
    )[0];
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(toInvestment(row));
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
    if (body.currentValue != null) patch.currentValue = String(Number(body.currentValue) || 0);
    if (body.allocation != null) patch.allocation = String(Number(body.allocation) || 0);
    if (body.ytd != null) patch.ytd = String(Number(body.ytd) || 0);
    if (typeof body.type === 'string') patch.type = body.type;

    const [row] = await db
      .update(investments)
      .set(patch)
      .where(and(eq(investments.userId, userId), eq(investments.id, params.id)))
      .returning();
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(toInvestment(row));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const rows = await db
      .delete(investments)
      .where(and(eq(investments.userId, userId), eq(investments.id, params.id)))
      .returning({ id: investments.id });
    if (rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
