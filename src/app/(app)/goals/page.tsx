import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { listExpenses, listGoals, listIncome } from '@/lib/db/queries';
import { totals } from '@/lib/derived';
import { GoalsScreen } from '@/screens/GoalsScreen';

export const dynamic = 'force-dynamic';

export default async function GoalsPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect('/sign-in');

  const [goals, income, expenses] = await Promise.all([
    listGoals(userId),
    listIncome(userId),
    listExpenses(userId),
  ]);
  const t = totals(income, expenses);
  return <GoalsScreen goals={goals} netCashFlow={t.netCashFlow} />;
}
