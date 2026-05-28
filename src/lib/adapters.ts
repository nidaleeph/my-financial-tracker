// Convert raw DB rows (pg returns numerics as strings) → domain types with proper numbers.

import type {
  Profile,
  IncomeSource,
  Expense,
  Goal,
  GoalBreakdownItem,
  Investment,
  LiquidAccount,
  BankSplit,
  Cadence,
  GoalPriority,
  GoalKind,
  BreakdownStatus,
  InvestmentType,
  LiquidType,
} from './types';
import { num } from './types';

type Row<T> = { [K in keyof T]: T[K] | string | null | undefined };

export const toProfile = (r: Row<{
  id: string;
  email: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
}>): Profile => ({
  id: String(r.id),
  email: String(r.email),
  name: String(r.name),
  currencyCode: String(r.currencyCode ?? 'PHP'),
  currencySymbol: String(r.currencySymbol ?? '₱'),
});

// A split row from any of the three split tables looks structurally identical.
export const toSplit = (r: {
  id: string;
  liquidId: string;
  amount: string;
}): BankSplit => ({
  id: r.id,
  liquidId: r.liquidId,
  amount: num(r.amount),
});

export const toIncome = (
  r: {
    id: string;
    label: string;
    amount: string;
    cadence: string;
    dayOfMonth: number;
    category: string;
    startDate: string | null;
    endDate: string | null;
    note: string | null;
  },
  splits: BankSplit[] = [],
): IncomeSource => ({
  id: r.id,
  label: r.label,
  amount: splits.length > 0 ? splits.reduce((s, x) => s + x.amount, 0) : num(r.amount),
  cadence: r.cadence as Cadence,
  dayOfMonth: Number(r.dayOfMonth ?? 31),
  category: r.category,
  startDate: r.startDate,
  endDate: r.endDate,
  note: r.note,
  splits,
});

export const toExpense = (
  r: {
    id: string;
    label: string;
    amount: string;
    cadence: string;
    dayOfMonth: number;
    startDate: string | null;
    endDate: string | null;
    category: string;
    icon: string;
    estimated: boolean;
  },
  splits: BankSplit[] = [],
): Expense => ({
  id: r.id,
  label: r.label,
  amount: splits.length > 0 ? splits.reduce((s, x) => s + x.amount, 0) : num(r.amount),
  cadence: r.cadence as Cadence,
  dayOfMonth: Number(r.dayOfMonth ?? 31),
  startDate: r.startDate,
  endDate: r.endDate,
  category: r.category,
  icon: r.icon,
  estimated: r.estimated,
  splits,
});

export const toGoal = (
  r: {
    id: string;
    label: string;
    kind: string;
    targetDate: string;
    targetAmount: string;
    savedAmount: string;
    priority: string;
    icon: string;
  },
  contributions: BankSplit[] = [],
): Goal => ({
  id: r.id,
  label: r.label,
  kind: (r.kind ?? 'saving') as GoalKind,
  targetDate: r.targetDate,
  targetAmount: num(r.targetAmount),
  savedAmount: num(r.savedAmount),
  priority: r.priority as GoalPriority,
  icon: r.icon,
  contributions,
});

export const toBreakdown = (r: {
  id: string;
  goalId: string;
  label: string;
  amount: string;
  status: string;
  sortOrder: number;
}): GoalBreakdownItem => ({
  id: r.id,
  goalId: r.goalId,
  label: r.label,
  amount: num(r.amount),
  status: r.status as BreakdownStatus,
  sortOrder: r.sortOrder,
});

export const toInvestment = (r: {
  id: string;
  label: string;
  currentValue: string;
  allocation: string;
  ytd: string;
  type: string;
}): Investment => ({
  id: r.id,
  label: r.label,
  currentValue: num(r.currentValue),
  allocation: num(r.allocation),
  ytd: num(r.ytd),
  type: r.type as InvestmentType,
});

export const toLiquid = (r: {
  id: string;
  label: string;
  amount: string;
  type: string;
  icon: string;
}): LiquidAccount => ({
  id: r.id,
  label: r.label,
  amount: num(r.amount),
  type: r.type as LiquidType,
  icon: r.icon,
});
