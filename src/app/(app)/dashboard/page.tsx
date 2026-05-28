import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import {
  getProfile,
  listGoals,
  listIncome,
  listExpenses,
  listLiquid,
  listInvestments,
} from '@/lib/db/queries';
import { netWorth, totals } from '@/lib/derived';
import { runDueSettlements } from '@/lib/settlement';
import { HomeScreen } from '@/screens/HomeScreen';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect('/sign-in');

  // Auto-run any due month-end settlements (idempotent — only runs once per month-end).
  // Income lands, expenses settle, goal contributions move from banks → goals.savedAmount.
  await runDueSettlements(userId);

  const [profile, goals, income, expenses, liquid, investments] = await Promise.all([
    getProfile(userId),
    listGoals(userId),
    listIncome(userId),
    listExpenses(userId),
    listLiquid(userId),
    listInvestments(userId),
  ]);

  if (!profile) redirect('/sign-in');

  const t = totals(income, expenses);
  const nw = netWorth(liquid, investments, goals);

  return (
    <HomeScreen
      profile={profile}
      goals={goals}
      income={income}
      expenses={expenses}
      liquid={liquid}
      netWorth={nw}
      totalIncome={t.totalIncome}
      totalExpenses={t.totalExpenses}
      netCashFlow={t.netCashFlow}
      savingsRate={t.savingsRate}
    />
  );
}
