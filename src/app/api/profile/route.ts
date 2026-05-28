import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { requireUserId, unauthorized, UnauthorizedError } from '@/lib/auth-utils';
import { toProfile } from '@/lib/adapters';

export async function GET() {
  try {
    const userId = await requireUserId();
    const row = (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(toProfile(row));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}

export async function PATCH(req: Request) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const patch: Record<string, string> = {};
    if (typeof body.name === 'string') patch.name = body.name;
    if (typeof body.currencyCode === 'string') patch.currencyCode = body.currencyCode;
    if (typeof body.currencySymbol === 'string') patch.currencySymbol = body.currencySymbol;
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }
    const [row] = await db.update(users).set(patch).where(eq(users.id, userId)).returning();
    return NextResponse.json(toProfile(row));
  } catch (err) {
    if (err instanceof UnauthorizedError) return unauthorized();
    throw err;
  }
}
