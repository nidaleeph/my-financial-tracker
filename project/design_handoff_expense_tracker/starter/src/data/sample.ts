// Seed data — port from `reference/data.js`. Replace with real backend in production.

import type { IncomeSource, Expense, Goal, Savings, Investment } from './types';

export const TODAY = new Date('2026-05-27');

export const INCOME: IncomeSource[] = [
  { id: 'salary', label: 'Net Salary', amount: 290000, cadence: 'monthly', category: 'employment', start: '2024-01-01', end: null, note: 'Monthly net (post-tax)' },
  { id: 'motor-brother', label: 'Motor Payment from Brother', amount: 4150, cadence: 'monthly', category: 'receivable', start: '2026-06-01', end: '2028-05-01', note: '24-month payback' },
];

export const EXPENSES: Expense[] = [
  { id: 'geely',      label: 'Geely EX5 Car Loan',         amount: 32500, end: '2030-09-01', category: 'vehicle',   icon: 'car' },
  { id: 'tithes',     label: 'Tithes & Giving',            amount: 29000, end: null,         category: 'giving',    icon: 'heart' },
  { id: 'household',  label: 'Household Contribution',     amount: 20000, end: null,         category: 'family',    icon: 'home' },
  { id: 'iphone',     label: 'iPhone 17 Pro Max',          amount: 4500,  end: '2027-07-01', category: 'devices',   icon: 'phone' },
  { id: 'macbook',    label: 'MacBook Pro M5 Pro',         amount: 6300,  end: '2028-05-01', category: 'devices',   icon: 'laptop' },
  { id: 'house-loan', label: 'Fiancée House Loan',         amount: 6000,  end: null,         category: 'family',    icon: 'key' },
  { id: 'gym',        label: 'Gym Membership',             amount: 2500,  end: null,         category: 'wellness',  icon: 'dumbbell' },
  { id: 'father',     label: 'Allowance for Father',       amount: 2500,  end: null,         category: 'family',    icon: 'hand' },
  { id: 'ev',         label: 'EV Charging',                amount: 2500,  end: null,         category: 'vehicle',   icon: 'bolt' },
  { id: 'tolls',      label: 'Tolls',                      amount: 2500,  end: null,         category: 'vehicle',   icon: 'road' },
  { id: 'subs',       label: 'Subscriptions & Delivery',   amount: 5000,  end: null,         category: 'lifestyle', icon: 'tv',     estimated: true },
  { id: 'misc',       label: 'Luxury & Miscellaneous',     amount: 10000, end: null,         category: 'lifestyle', icon: 'sparkle',estimated: true },
];

export const SAVINGS: Savings = {
  current: 450000,
  allocations: [
    { id: 'wedding',   label: 'Wedding Fund',         amount: 300000, color: 'accent',  target: 600000 },
    { id: 'emergency', label: 'Emergency Fund',       amount: 100000, color: 'neutral', target: 600000 },
    { id: 'invest',    label: 'Investment Portfolio', amount:  50000, color: 'muted',   target: null },
  ],
};

export const GOALS: Goal[] = [
  {
    id: 'wedding', label: 'Wedding', date: '2027-02-25', target: 600000, saved: 300000, priority: 'primary',
    breakdown: [
      { id: 'venue',    label: 'Venue & Reception',  amount: 200000, status: 'planned' },
      { id: 'catering', label: 'Catering & Bar',     amount: 150000, status: 'planned' },
      { id: 'photo',    label: 'Photo & Video',      amount:  70000, status: 'planned' },
      { id: 'attire',   label: 'Attire & Beauty',    amount:  50000, status: 'planned' },
      { id: 'decor',    label: 'Flowers & Decor',    amount:  50000, status: 'planned' },
      { id: 'coord',    label: 'Coordination',       amount:  30000, status: 'planned' },
      { id: 'rings',    label: 'Rings & Stationery', amount:  30000, status: 'planned' },
      { id: 'buffer',   label: 'Contingency Buffer', amount:  20000, status: 'planned' },
    ],
  },
  { id: 'emergency',  label: '6-Month Emergency Fund', date: '2027-12-01', target:  600000, saved: 100000, priority: 'high',   breakdown: [] },
  { id: 'invest-1m',  label: 'Investment Portfolio',   date: '2028-12-01', target: 1000000, saved:  50000, priority: 'medium', breakdown: [] },
  { id: 'house-down', label: 'House Down Payment',     date: '2030-01-01', target: 2000000, saved:      0, priority: 'future', breakdown: [] },
];

export const INVESTMENTS: Investment[] = [
  { id: 'mp2',       label: 'Pag-IBIG MP2',         allocation:  5000, ytd:  6.2, type: 'fixed' },
  { id: 'sandp',     label: 'S&P 500 Index ETF',    allocation: 10000, ytd:  8.4, type: 'equity' },
  { id: 'ph-stocks', label: 'PH Blue-chip Stocks',  allocation:  5000, ytd:  3.1, type: 'equity' },
  { id: 'tbill',     label: 'Treasury Bills',       allocation:  5000, ytd:  5.8, type: 'fixed' },
  { id: 'crypto',    label: 'Crypto (BTC/ETH)',     allocation:  2000, ytd: 14.2, type: 'speculative' },
];
