// Derived calculations — pure functions, easy to test.
// All amounts in PHP. Currency symbol "₱".

import type { IncomeSource, Expense } from './types';
import { TODAY, INCOME, EXPENSES } from './sample';
import { differenceInCalendarDays, differenceInCalendarMonths, parseISO } from 'date-fns';

export function fmtPHP(n: number, opts: { sign?: boolean; compact?: boolean } = {}) {
  const { sign = false, compact = false } = opts;
  if (n == null || Number.isNaN(n)) return '—';
  let s: string;
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) s = (n / 1_000_000).toFixed(2) + 'M';
    else s = (n / 1000).toFixed(1) + 'K';
  } else {
    s = Math.abs(n).toLocaleString('en-US');
  }
  return (n < 0 ? '−' : sign ? '+' : '') + '₱' + s;
}

export function incomeAtMonth(dateISO: string, sources: IncomeSource[] = INCOME) {
  const d = parseISO(dateISO);
  return sources.reduce((sum, i) => {
    const start = i.start ? parseISO(i.start) : null;
    const end = i.end ? parseISO(i.end) : null;
    if (start && d < start) return sum;
    if (end && d > end) return sum;
    return sum + i.amount;
  }, 0);
}

export function expensesAtMonth(dateISO: string, expenses: Expense[] = EXPENSES) {
  const d = parseISO(dateISO);
  return expenses.reduce((sum, e) => {
    const end = e.end ? parseISO(e.end) : null;
    if (end && d > end) return sum;
    return sum + e.amount;
  }, 0);
}

export function weddingCountdown(target = new Date('2027-02-25')) {
  const days = differenceInCalendarDays(target, TODAY);
  const months = differenceInCalendarMonths(target, TODAY);
  return { days, months, date: target };
}

export const TOTAL_INCOME = INCOME.reduce((s, i) => s + i.amount, 0);
export const TOTAL_EXPENSES = EXPENSES.reduce((s, e) => s + e.amount, 0);
export const NET_CASHFLOW = TOTAL_INCOME - TOTAL_EXPENSES;
export const SAVINGS_RATE = NET_CASHFLOW / TOTAL_INCOME;
