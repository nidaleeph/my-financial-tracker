import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import {
  listExpenses,
  listGoals,
  listIncome,
  listInvestments,
  listLiquid,
} from '@/lib/db/queries';
import { buildForecast, netWorth } from '@/lib/derived';
import { runDueSettlements } from '@/lib/settlement';
import { ForecastScreen } from '@/screens/ForecastScreen';

export const dynamic = 'force-dynamic';

export default async function ForecastPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect('/sign-in');

  await runDueSettlements(userId);

  const [user, income, expenses, goals, liquid, investments] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)).limit(1).then((r) => r[0] ?? null),
    listIncome(userId),
    listExpenses(userId),
    listGoals(userId),
    listLiquid(userId),
    listInvestments(userId),
  ]);

  const nw = netWorth(liquid, investments, goals);
  const forecast = buildForecast(income, expenses, goals, liquid, investments, 36);

  return (
    <ForecastScreen
      forecast={forecast}
      liquid={liquid}
      goals={goals}
      startingNetWorth={nw.total}
      lastSettledDate={user?.lastSettledDate ?? null}
    />
  );
}
