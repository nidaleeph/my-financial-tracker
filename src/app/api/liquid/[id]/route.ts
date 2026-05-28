import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { liquidAccounts } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toLiquid } from '@/lib/adapters';

interface Ctx {
  params: { id: string };
}

export async function GET(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const row = (
      await db
        .select()
        .from(liquidAccounts)
        .where(and(eq(liquidAccounts.userId, userId), eq(liquidAccounts.id, params.id)))
        .limit(1)
    )[0];
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(toLiquid(row));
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
    if (typeof body.type === 'string') patch.type = body.type;
    if (typeof body.icon === 'string') patch.icon = body.icon;

    const [row] = await db
      .update(liquidAccounts)
      .set(patch)
      .where(and(eq(liquidAccounts.userId, userId), eq(liquidAccounts.id, params.id)))
      .returning();
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(toLiquid(row));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const rows = await db
      .delete(liquidAccounts)
      .where(and(eq(liquidAccounts.userId, userId), eq(liquidAccounts.id, params.id)))
      .returning({ id: liquidAccounts.id });
    if (rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
