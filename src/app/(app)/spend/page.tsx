import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import {
  listExpenses,
  listGoals,
  listIncome,
  listLiquid,
} from '@/lib/db/queries';
import { totals } from '@/lib/derived';
import { runDueSettlements } from '@/lib/settlement';
import { SpendScreen } from '@/screens/SpendScreen';

export const dynamic = 'force-dynamic';

export default async function SpendPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect('/sign-in');

  await runDueSettlements(userId);

  const [expenses, income, goals, liquid] = await Promise.all([
    listExpenses(userId),
    listIncome(userId),
    listGoals(userId),
    listLiquid(userId),
  ]);
  const t = totals(income, expenses);
  return (
    <SpendScreen
      expenses={expenses}
      income={income}
      goals={goals}
      liquid={liquid}
      totalIncome={t.totalIncome}
    />
  );
}
