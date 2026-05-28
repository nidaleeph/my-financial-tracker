// Pure calc helpers. No I/O. Used by both server (initial render) and client (live).

import {
  differenceInCalendarDays,
  differenceInCalendarMonths,
  parseISO,
} from 'date-fns';
import type {
  Expense,
  ForecastFlow,
  ForecastRow,
  Goal,
  IncomeSource,
  Investment,
  LiquidAccount,
  NetWorth,
} from './types';
import { effectiveAmount, goalCountsInNetWorth } from './types';

// ─── Expense cadence helpers ────────────────────────────────────────────────
// True if this expense should be applied in the given month.
export function expenseAppliesIn(ex: Expense, monthDate: Date): boolean {
  const end = ex.endDate ? parseISO(ex.endDate) : null;
  if (end && monthDate > end) return false;
  const start = ex.startDate ? parseISO(ex.startDate) : null;
  if (ex.cadence === 'monthly') {
    if (start && monthDate < start) return false;
    return true;
  }
  if (ex.cadence === 'one-off') {
    if (!start) return false;
    return (
      start.getFullYear() === monthDate.getFullYear() &&
      start.getMonth() === monthDate.getMonth()
    );
  }
  if (ex.cadence === 'annual') {
    if (!start) return false;
    if (monthDate < start) return false;
    return start.getMonth() === monthDate.getMonth();
  }
  return true;
}

export function incomeAtMonth(dateISO: string, sources: IncomeSource[]) {
  const d = parseISO(dateISO);
  return sources.reduce((sum, i) => {
    const start = i.startDate ? parseISO(i.startDate) : null;
    const end = i.endDate ? parseISO(i.endDate) : null;
    if (start && d < start) return sum;
    if (end && d > end) return sum;
    return sum + effectiveAmount(i);
  }, 0);
}

export function expensesAtMonth(dateISO: string, list: Expense[]) {
  const d = parseISO(dateISO);
  return list.reduce((sum, e) => {
    if (!expenseAppliesIn(e, d)) return sum;
    return sum + effectiveAmount(e);
  }, 0);
}

// "This month" totals — anchored to anchor date's month so cadence is respected.
export function totals(
  income: IncomeSource[],
  expenses: Expense[],
  anchor: Date = new Date(),
) {
  const monthStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const ds = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}-01`;
  const totalIncome = incomeAtMonth(ds, income);
  const totalExpenses = expensesAtMonth(ds, expenses);
  const netCashFlow = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? netCashFlow / totalIncome : 0;
  return { totalIncome, totalExpenses, netCashFlow, savingsRate };
}

export function goalCountdown(targetDateISO: string, from: Date = new Date()) {
  const d = parseISO(targetDateISO);
  return {
    days: Math.max(0, differenceInCalendarDays(d, from)),
    months: Math.max(0, differenceInCalendarMonths(d, from)),
    date: d,
  };
}

export function goalPace(goal: Goal, from: Date = new Date()) {
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  const months = Math.max(1, differenceInCalendarMonths(parseISO(goal.targetDate), from));
  return { remaining, months, perMonth: Math.ceil(remaining / months) };
}

// Net worth = liquid + investments + (saving + investment goals).savedAmount.
// Spending goals are tracked separately in `spentOnGoals` and excluded from total.
export function netWorth(
  liquid: LiquidAccount[],
  investments: Investment[],
  goals: Goal[],
): NetWorth {
  const liq = liquid.reduce((s, a) => s + a.amount, 0);
  const inv = investments.reduce((s, i) => s + i.currentValue, 0);
  let gls = 0;
  let spent = 0;
  for (const g of goals) {
    if (goalCountsInNetWorth(g.kind)) gls += g.savedAmount;
    else spent += g.savedAmount;
  }
  return {
    liquid: liq,
    investments: inv,
    goals: gls,
    spentOnGoals: spent,
    total: liq + inv + gls,
  };
}

// Per-month, per-bank forecast starting next month.
// Net worth excludes spending-goal balances; spentOnGoals is tracked separately.
export function buildForecast(
  income: IncomeSource[],
  expenses: Expense[],
  goalsList: Goal[],
  liquid: LiquidAccount[],
  investments: Investment[],
  months = 12,
  from: Date = new Date(),
): ForecastRow[] {
  const rows: ForecastRow[] = [];
  const start = new Date(from.getFullYear(), from.getMonth() + 1, 1);

  const defaultBank = liquid[0]?.id ?? null;
  const initLiquid: Record<string, number> = {};
  for (const a of liquid) initLiquid[a.id] = a.amount;

  const goalSaved: Record<string, number> = {};
  for (const g of goalsList) goalSaved[g.id] = g.savedAmount;

  const totalInvestments = investments.reduce((s, i) => s + i.currentValue, 0);

  for (let i = 0; i < months; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    const dateAt = parseISO(ds);

    let monthIncome = 0;
    let monthExpenses = 0;
    const incomeFlows: ForecastFlow[] = [];
    const expenseFlows: ForecastFlow[] = [];
    const contributionFlows: ForecastFlow[] = [];

    for (const inc of income) {
      const startD = inc.startDate ? parseISO(inc.startDate) : null;
      const endD = inc.endDate ? parseISO(inc.endDate) : null;
      if (startD && dateAt < startD) continue;
      if (endD && dateAt > endD) continue;

      const amt = effectiveAmount(inc);
      monthIncome += amt;
      const flowSplits: { liquidId: string; amount: number }[] = [];
      if (inc.splits.length > 0) {
        for (const s of inc.splits) {
          if (initLiquid[s.liquidId] != null) initLiquid[s.liquidId] += s.amount;
          flowSplits.push({ liquidId: s.liquidId, amount: s.amount });
        }
      } else if (defaultBank) {
        initLiquid[defaultBank] = (initLiquid[defaultBank] ?? 0) + amt;
        flowSplits.push({ liquidId: defaultBank, amount: amt });
      }
      incomeFlows.push({ sourceId: inc.id, label: inc.label, amount: amt, splits: flowSplits });
    }

    for (const ex of expenses) {
      if (!expenseAppliesIn(ex, dateAt)) continue;
      const amt = effectiveAmount(ex);
      monthExpenses += amt;
      const flowSplits: { liquidId: string; amount: number }[] = [];
      if (ex.splits.length > 0) {
        for (const s of ex.splits) {
          if (initLiquid[s.liquidId] != null) initLiquid[s.liquidId] -= s.amount;
          flowSplits.push({ liquidId: s.liquidId, amount: s.amount });
        }
      } else if (defaultBank) {
        initLiquid[defaultBank] = (initLiquid[defaultBank] ?? 0) - amt;
        flowSplits.push({ liquidId: defaultBank, amount: amt });
      }
      expenseFlows.push({ sourceId: ex.id, label: ex.label, amount: amt, splits: flowSplits });
    }

    for (const g of goalsList) {
      if (g.contributions.length === 0) continue;
      // Cap contributions at the goal's remaining-to-target. If already full, skip
      // entirely. If the last month would overshoot, scale the planned splits down
      // proportionally so this month tops it up exactly to target.
      const currentSaved = goalSaved[g.id] ?? 0;
      const remaining = g.targetAmount - currentSaved;
      if (remaining <= 0) continue;
      const planned = g.contributions.reduce((s, c) => s + c.amount, 0);
      if (planned <= 0) continue;
      const factor = planned > remaining ? remaining / planned : 1;

      let contribTotal = 0;
      const flowSplits: { liquidId: string; amount: number }[] = [];
      for (const c of g.contributions) {
        const amt = c.amount * factor;
        if (initLiquid[c.liquidId] != null) initLiquid[c.liquidId] -= amt;
        goalSaved[g.id] = (goalSaved[g.id] ?? 0) + amt;
        contribTotal += amt;
        flowSplits.push({ liquidId: c.liquidId, amount: amt });
      }
      contributionFlows.push({
        sourceId: g.id,
        label: g.label,
        amount: contribTotal,
        splits: flowSplits,
      });
    }

    const liquidTotal = Object.values(initLiquid).reduce((s, v) => s + v, 0);
    let goalsInNW = 0;
    let spent = 0;
    for (const g of goalsList) {
      const v = goalSaved[g.id] ?? 0;
      if (goalCountsInNetWorth(g.kind)) goalsInNW += v;
      else spent += v;
    }
    const total = liquidTotal + goalsInNW + totalInvestments;

    rows.push({
      date: ds,
      monthLabel: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      income: monthIncome,
      expenses: monthExpenses,
      net: monthIncome - monthExpenses,
      liquid: liquidTotal,
      goals: goalsInNW,
      spentOnGoals: spent,
      investments: totalInvestments,
      total,
      liquidByBank: { ...initLiquid },
      goalsByGoal: { ...goalSaved },
      incomeFlows,
      expenseFlows,
      contributionFlows,
    });
  }

  return rows;
}
