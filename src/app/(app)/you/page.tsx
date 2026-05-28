import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import {
  getProfile,
  listExpenses,
  listGoals,
  listIncome,
  listInvestments,
  listLiquid,
} from '@/lib/db/queries';
import { netWorth, totals } from '@/lib/derived';
import { YouScreen } from '@/screens/YouScreen';

export const dynamic = 'force-dynamic';

export default async function YouPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect('/sign-in');

  const [profile, liquid, investments, goals, income, expenses] = await Promise.all([
    getProfile(userId),
    listLiquid(userId),
    listInvestments(userId),
    listGoals(userId),
    listIncome(userId),
    listExpenses(userId),
  ]);
  if (!profile) redirect('/sign-in');

  const nw = netWorth(liquid, investments, goals);
  const t = totals(income, expenses);
  return <YouScreen profile={profile} netWorth={nw} savingsRate={t.savingsRate} />;
}
