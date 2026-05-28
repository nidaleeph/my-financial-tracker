'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';
import { ShellContext } from './shell-context';
import { SideNav, BottomNav } from './SideNav';
import { ExpenseFormModal } from './forms/ExpenseForm';
import { IncomeFormModal } from './forms/IncomeForm';
import { GoalFormModal } from './forms/GoalForm';
import { AllocateFormModal } from './forms/AllocateForm';
import { InvestmentFormModal } from './forms/InvestmentForm';
import { LiquidFormModal } from './forms/LiquidForm';
import { ApplyTweaks, TweaksPanelModal } from './forms/TweaksPanel';
import { WeddingSheetContainer } from './forms/WeddingSheetContainer';

export function AppShell({ children }: { children: ReactNode }) {
  const [weddingGoalId, setWeddingGoalId] = useState<string | null>(null);

  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expenseId, setExpenseId] = useState<string | undefined>();

  const [incomeOpen, setIncomeOpen] = useState(false);
  const [incomeId, setIncomeId] = useState<string | undefined>();

  const [goalOpen, setGoalOpen] = useState(false);
  const [goalId, setGoalId] = useState<string | undefined>();

  const [investOpen, setInvestOpen] = useState(false);
  const [investId, setInvestId] = useState<string | undefined>();

  const [liquidOpen, setLiquidOpen] = useState(false);
  const [liquidId, setLiquidId] = useState<string | undefined>();

  const [allocateGoalId, setAllocateGoalId] = useState<string | null>(null);

  const [tweaksOpen, setTweaksOpen] = useState(false);

  const value = useMemo(
    () => ({
      openWeddingSheet: (id: string) => setWeddingGoalId(id),
      openExpenseForm: (id?: string) => {
        setExpenseId(id);
        setExpenseOpen(true);
      },
      openIncomeForm: (id?: string) => {
        setIncomeId(id);
        setIncomeOpen(true);
      },
      openGoalForm: (id?: string) => {
        setGoalId(id);
        setGoalOpen(true);
      },
      openInvestmentForm: (id?: string) => {
        setInvestId(id);
        setInvestOpen(true);
      },
      openLiquidForm: (id?: string) => {
        setLiquidId(id);
        setLiquidOpen(true);
      },
      openAllocateForm: (id: string) => setAllocateGoalId(id),
      openTweaks: () => setTweaksOpen(true),
    }),
    [],
  );

  return (
    <SessionProvider>
      <ApplyTweaks />
      <ShellContext.Provider value={value}>
        <div className="flex min-h-screen">
          <SideNav />
          <main className="flex-1 min-w-0">
            <div className="mx-auto w-full max-w-3xl">{children}</div>
          </main>
        </div>
        <BottomNav />

        {weddingGoalId && (
          <WeddingSheetContainer
            goalId={weddingGoalId}
            onClose={() => setWeddingGoalId(null)}
          />
        )}
        <ExpenseFormModal
          open={expenseOpen}
          expenseId={expenseId}
          onClose={() => setExpenseOpen(false)}
        />
        <IncomeFormModal
          open={incomeOpen}
          incomeId={incomeId}
          onClose={() => setIncomeOpen(false)}
        />
        <GoalFormModal
          open={goalOpen}
          goalId={goalId}
          onClose={() => setGoalOpen(false)}
        />
        <InvestmentFormModal
          open={investOpen}
          investmentId={investId}
          onClose={() => setInvestOpen(false)}
        />
        <LiquidFormModal
          open={liquidOpen}
          liquidId={liquidId}
          onClose={() => setLiquidOpen(false)}
        />
        <AllocateFormModal
          open={!!allocateGoalId}
          goalId={allocateGoalId}
          onClose={() => setAllocateGoalId(null)}
        />
        <TweaksPanelModal open={tweaksOpen} onClose={() => setTweaksOpen(false)} />
      </ShellContext.Provider>
    </SessionProvider>
  );
}
