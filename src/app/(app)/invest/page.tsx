import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { listInvestments } from '@/lib/db/queries';
import { InvestScreen } from '@/screens/InvestScreen';

export const dynamic = 'force-dynamic';

export default async function InvestPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect('/sign-in');

  const investments = await listInvestments(userId);
  return <InvestScreen investments={investments} />;
}
