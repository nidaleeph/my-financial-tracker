// Domain types — what flows from API → UI. Amounts are plain numbers (decimals
// from the DB are converted at the boundary so the UI can do arithmetic).

export type Cadence = 'monthly' | 'weekly' | 'annual' | 'one-off';
export type GoalPriority = 'primary' | 'high' | 'medium' | 'future';
export type GoalKind = 'spending' | 'saving' | 'investment';
export type BreakdownStatus = 'planned' | 'reserved' | 'paid';
export type InvestmentType = 'fixed' | 'equity' | 'speculative';
export type LiquidType = 'bank' | 'cash' | 'wallet';

// Goal kinds that count toward net worth. Spending goals' savedAmount is
// money already gone, so it's tracked for progress but excluded from NW math.
export const goalCountsInNetWorth = (kind: GoalKind) => kind !== 'spending';

export interface Profile {
  id: string;
  name: string;
  email: string;
  currencyCode: string;
  currencySymbol: string;
}

// A per-bank split. Used uniformly for income, expense, and goal contributions.
export interface BankSplit {
  id: string;
  liquidId: string;
  amount: number;
}

export interface IncomeSource {
  id: string;
  label: string;
  amount: number;
  cadence: Cadence;
  dayOfMonth: number;        // 1-31, clamped to last day of month
  category: string;
  startDate: string | null;
  endDate: string | null;
  note: string | null;
  splits: BankSplit[];
}

export interface Expense {
  id: string;
  label: string;
  amount: number;
  cadence: Cadence;
  dayOfMonth: number;
  startDate: string | null;
  endDate: string | null;
  category: string;
  icon: string;
  estimated: boolean;
  splits: BankSplit[];
}

export interface GoalBreakdownItem {
  id: string;
  goalId: string;
  label: string;
  amount: number;
  status: BreakdownStatus;
  sortOrder: number;
}

export interface Goal {
  id: string;
  label: string;
  kind: GoalKind;       // spending = sunk (not in NW); saving/investment = in NW
  targetDate: string;
  targetAmount: number;
  savedAmount: number;
  priority: GoalPriority;
  icon: string;
  contributions: BankSplit[];
}

export interface Investment {
  id: string;
  label: string;
  currentValue: number;
  allocation: number;
  ytd: number;
  type: InvestmentType;
}

export interface LiquidAccount {
  id: string;
  label: string;
  amount: number;
  type: LiquidType;
  icon: string;
}

export interface ForecastFlow {
  sourceId: string;
  label: string;
  amount: number;
  splits: { liquidId: string; amount: number }[];
}

export interface ForecastRow {
  date: string;
  monthLabel: string;
  income: number;
  expenses: number;
  net: number;
  liquid: number;
  goals: number;        // saving + investment goal saved totals (in NW)
  spentOnGoals: number; // spending goal saved totals (NOT in NW)
  investments: number;
  total: number;        // = liquid + goals + investments
  liquidByBank: Record<string, number>;
  goalsByGoal: Record<string, number>; // every goal id (incl. spending)
  incomeFlows: ForecastFlow[];
  expenseFlows: ForecastFlow[];
  contributionFlows: ForecastFlow[];
}

export interface NetWorth {
  liquid: number;
  investments: number;
  goals: number;         // sum of saving/investment goals.savedAmount
  spentOnGoals: number;  // sum of spending goals.savedAmount (NOT in NW)
  total: number;         // liquid + investments + goals
}

export const num = (s: string | number | null | undefined): number =>
  s == null ? 0 : typeof s === 'number' ? s : Number.parseFloat(s);

export function effectiveAmount(parent: { amount: number; splits: BankSplit[] }) {
  if (parent.splits && parent.splits.length > 0) {
    return parent.splits.reduce((s, x) => s + x.amount, 0);
  }
  return parent.amount;
}
