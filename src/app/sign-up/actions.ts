'use server';

import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { signIn } from '@/auth';

export interface SignUpState {
  error?: string;
}

export async function signUpAction(
  _prev: SignUpState | undefined,
  formData: FormData,
): Promise<SignUpState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!name || !email || !password) return { error: 'All fields required.' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) return { error: 'An account with that email already exists.' };

  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  // Watermark = end of previous month. Per-event settlement will replay every
  // income/expense/contribution event with date > this watermark.
  const now = new Date();
  const last = new Date(now.getFullYear(), now.getMonth(), 0);
  const lastSettledDate = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, '0')}-${String(last.getDate()).padStart(2, '0')}`;
  await db.insert(users).values({ id, email, name, passwordHash, lastSettledDate });

  // signIn() will throw a redirect — that's the success path.
  await signIn('credentials', {
    email,
    password,
    redirectTo: '/dashboard',
  });

  return {};
}
