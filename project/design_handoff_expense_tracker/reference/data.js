// data.js — Financial data model for the Expense Tracker
// All amounts in PHP (₱)

// Reference date for the prototype (so calculations are stable)
// Real app would use new Date()
window.TODAY = new Date('2026-05-27');

window.PROFILE = {
  name: 'Jonathan',
  currency: '₱',
  currencyCode: 'PHP',
  asOf: window.TODAY,
};

window.INCOME = [
  {
    id: 'salary',
    label: 'Net Salary',
    amount: 290000,
    cadence: 'monthly',
    category: 'employment',
    start: '2024-01-01',
    end: null,
    note: 'Monthly net (post-tax)',
  },
  {
    id: 'motor-brother',
    label: 'Motor Payment from Brother',
    amount: 4150,
    cadence: 'monthly',
    category: 'receivable',
    start: '2026-06-01',
    end: '2028-05-01',
    note: '24-month payback',
  },
];

window.EXPENSES = [
  { id: 'geely',      label: 'Geely EX5 Car Loan',           amount: 32500, end: '2030-09-01', category: 'vehicle',    icon: 'car' },
  { id: 'tithes',     label: 'Tithes & Giving',              amount: 29000, end: null,         category: 'giving',     icon: 'heart',  recurring: 'sacred' },
  { id: 'household',  label: 'Household Contribution',       amount: 20000, end: null,         category: 'family',     icon: 'home' },
  { id: 'iphone',     label: 'iPhone 17 Pro Max',            amount: 4500,  end: '2027-07-01', category: 'devices',    icon: 'phone' },
  { id: 'macbook',    label: 'MacBook Pro M5 Pro',           amount: 6300,  end: '2028-05-01', category: 'devices',    icon: 'laptop' },
  { id: 'house-loan', label: 'Fiancée House Loan',           amount: 6000,  end: null,         category: 'family',     icon: 'key' },
  { id: 'gym',        label: 'Gym Membership',               amount: 2500,  end: null,         category: 'wellness',   icon: 'dumbbell' },
  { id: 'father',     label: 'Allowance for Father',         amount: 2500,  end: null,         category: 'family',     icon: 'hand' },
  { id: 'ev',         label: 'EV Charging',                  amount: 2500,  end: null,         category: 'vehicle',    icon: 'bolt' },
  { id: 'tolls',      label: 'Tolls',                        amount: 2500,  end: null,         category: 'vehicle',    icon: 'road' },
  { id: 'subs',       label: 'Subscriptions & Delivery',     amount: 5000,  end: null,         category: 'lifestyle',  icon: 'tv',     estimated: true },
  { id: 'misc',       label: 'Luxury & Miscellaneous',       amount: 10000, end: null,         category: 'lifestyle',  icon: 'sparkle',estimated: true },
];

window.SAVINGS = {
  current: 450000,
  allocations: [
    { id: 'wedding',    label: 'Wedding Fund',          amount: 300000, color: 'accent', target: 600000 },
    { id: 'emergency',  label: 'Emergency Fund',        amount: 100000, color: 'neutral', target: 600000 },
    { id: 'invest',     label: 'Investment Portfolio',  amount:  50000, color: 'muted',   target: null },
  ],
};

window.GOALS = [
  {
    id: 'wedding',
    label: 'Wedding',
    date: '2027-02-25',
    target: 600000,
    saved: 300000,
    priority: 'primary',
    breakdown: [
      { id: 'venue',     label: 'Venue & Reception',  amount: 200000, status: 'planned' },
      { id: 'catering',  label: 'Catering & Bar',     amount: 150000, status: 'planned' },
      { id: 'photo',     label: 'Photo & Video',      amount:  70000, status: 'planned' },
      { id: 'attire',    label: 'Attire & Beauty',    amount:  50000, status: 'planned' },
      { id: 'decor',     label: 'Flowers & Decor',    amount:  50000, status: 'planned' },
      { id: 'coord',     label: 'Coordination',       amount:  30000, status: 'planned' },
      { id: 'rings',     label: 'Rings & Stationery', amount:  30000, status: 'planned' },
      { id: 'buffer',    label: 'Contingency Buffer', amount:  20000, status: 'planned' },
    ],
  },
  {
    id: 'emergency',
    label: '6-Month Emergency Fund',
    date: '2027-12-01',
    target: 600000,
    saved: 100000,
    priority: 'high',
    breakdown: [],
  },
  {
    id: 'invest-1m',
    label: 'Investment Portfolio',
    date: '2028-12-01',
    target: 1000000,
    saved: 50000,
    priority: 'medium',
    breakdown: [],
  },
  {
    id: 'house-down',
    label: 'House Down Payment',
    date: '2030-01-01',
    target: 2000000,
    saved: 0,
    priority: 'future',
    breakdown: [],
  },
];

window.INVESTMENTS = [
  { id: 'mp2',     label: 'Pag-IBIG MP2',          allocation: 5000,  ytd: 6.2, type: 'fixed' },
  { id: 'sandp',   label: 'S&P 500 Index ETF',     allocation: 10000, ytd: 8.4, type: 'equity' },
  { id: 'ph-stocks', label: 'PH Blue-chip Stocks', allocation: 5000,  ytd: 3.1, type: 'equity' },
  { id: 'tbill',   label: 'Treasury Bills',        allocation: 5000,  ytd: 5.8, type: 'fixed' },
  { id: 'crypto',  label: 'Crypto (BTC/ETH)',      allocation: 2000,  ytd:14.2, type: 'speculative' },
];

// ─── Derived helpers ─────────────────────────────────────────────────────────

window.fmt = (n, opts = {}) => {
  const { sign = false, compact = false, decimals = 0 } = opts;
  if (n == null || Number.isNaN(n)) return '—';
  let s;
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) s = (n / 1_000_000).toFixed(2) + 'M';
    else s = (n / 1000).toFixed(1) + 'K';
  } else {
    s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }
  const prefix = n < 0 ? '−' : sign ? '+' : '';
  return prefix + s;
};

window.monthsBetween = (a, b) => {
  const da = new Date(a), db = new Date(b);
  return (db.getFullYear() - da.getFullYear()) * 12 + (db.getMonth() - da.getMonth());
};

window.daysBetween = (a, b) => {
  const da = new Date(a), db = new Date(b);
  return Math.round((db - da) / (1000 * 60 * 60 * 24));
};

// Income/expense values at a specific month (yyyy-mm-01)
window.incomeAt = (dateStr) => {
  const d = new Date(dateStr);
  return window.INCOME.reduce((sum, i) => {
    const start = i.start ? new Date(i.start) : null;
    const end = i.end ? new Date(i.end) : null;
    if (start && d < start) return sum;
    if (end && d > end) return sum;
    return sum + i.amount;
  }, 0);
};

window.expensesAt = (dateStr) => {
  const d = new Date(dateStr);
  return window.EXPENSES.reduce((sum, e) => {
    const end = e.end ? new Date(e.end) : null;
    if (end && d > end) return sum;
    return sum + e.amount;
  }, 0);
};

// 36-month forecast from today
window.buildForecast = () => {
  const rows = [];
  const start = new Date(window.TODAY);
  start.setDate(1);
  let runningSavings = window.SAVINGS.current;
  for (let i = 0; i < 36; i++) {
    const d = new Date(start);
    d.setMonth(start.getMonth() + i);
    const ds = d.toISOString().slice(0, 10);
    const inc = window.incomeAt(ds);
    const exp = window.expensesAt(ds);
    const net = inc - exp;
    runningSavings += net;
    rows.push({
      date: ds,
      monthLabel: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      income: inc,
      expenses: exp,
      net,
      savings: runningSavings,
    });
  }
  return rows;
};

// Months between today and wedding
window.weddingCountdown = () => {
  const wd = new Date('2027-02-25');
  const days = window.daysBetween(window.TODAY, wd);
  const months = window.monthsBetween(window.TODAY, wd);
  return { days, months, date: wd };
};

// Total income / expenses / net for the current month
window.TOTAL_INCOME = window.INCOME.reduce((s, i) => s + i.amount, 0);
window.TOTAL_EXPENSES = window.EXPENSES.reduce((s, e) => s + e.amount, 0);
window.NET_CASHFLOW = window.TOTAL_INCOME - window.TOTAL_EXPENSES;
window.SAVINGS_RATE = window.NET_CASHFLOW / window.TOTAL_INCOME;
