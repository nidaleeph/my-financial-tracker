'use client';

import { createContext, useContext } from 'react';

export type ShellState = {
  openWeddingSheet: (goalId: string) => void;
  openExpenseForm: (expenseId?: string) => void;
  openIncomeForm: (incomeId?: string) => void;
  openGoalForm: (goalId?: string) => void;
  openInvestmentForm: (investmentId?: string) => void;
  openLiquidForm: (liquidId?: string) => void;
  openAllocateForm: (goalId: string) => void;
  openTweaks: () => void;
};

const noop = () => {
  /* default no-op so subcomponents can render in isolation if ever needed */
};

export const ShellContext = createContext<ShellState>({
  openWeddingSheet: noop,
  openExpenseForm: noop,
  openIncomeForm: noop,
  openGoalForm: noop,
  openInvestmentForm: noop,
  openLiquidForm: noop,
  openAllocateForm: noop,
  openTweaks: noop,
});

export const useAppShell = () => useContext(ShellContext);
