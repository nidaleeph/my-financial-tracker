// Domain types for the Expense Tracker

export type Cadence = 'monthly' | 'weekly' | 'annual' | 'one-off';

export interface IncomeSource {
  id: string;
  label: string;
  amount: number;
  cadence: Cadence;
  category: string;
  start: string | null;   // ISO date, null = always-on
  end: string | null;     // ISO date, null = ongoing
  note?: string;
}

export interface Expense {
  id: string;
  label: string;
  amount: number;
  end: string | null;
  category: string;
  icon: string;
  estimated?: boolean;
}

export interface GoalBreakdownItem {
  id: string;
  label: string;
  amount: number;
  status: 'planned' | 'reserved' | 'paid';
}

export interface Goal {
  id: string;
  label: string;
  date: string;            // target date
  target: number;
  saved: number;
  priority: 'primary' | 'high' | 'medium' | 'future';
  breakdown: GoalBreakdownItem[];
}

export interface SavingsAllocation {
  id: string;
  label: string;
  amount: number;
  color: 'accent' | 'neutral' | 'muted';
  target: number | null;
}

export interface Savings {
  current: number;
  allocations: SavingsAllocation[];
}

export interface Investment {
  id: string;
  label: string;
  allocation: number;       // monthly contribution
  ytd: number;              // % return YTD
  type: 'fixed' | 'equity' | 'speculative';
}
