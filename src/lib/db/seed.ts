import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import {
  users,
  incomeSources,
  incomeSplits,
  expenses,
  expenseSplits,
  goals,
  goalBreakdown,
  goalContributions,
  liquidAccounts,
} from './schema';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const pool = new Pool({
  connectionString: url,
  ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
});
const db = drizzle(pool);

const DEFAULT_USER_ID = 'jonathan';
const DEFAULT_EMAIL = 'nidaleeph@gmail.com';
const DEFAULT_PASSWORD = 'Jonah189';

function endOfPriorMonthISO(): string {
  const d = new Date();
  const last = new Date(d.getFullYear(), d.getMonth(), 0); // day 0 of current month = last day of prior
  return `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, '0')}-${String(last.getDate()).padStart(2, '0')}`;
}

async function main() {
  console.log('Seeding database…');

  // Safety: refuse to overwrite existing data unless SEED_FORCE=1.
  const existing = await db.select().from(users).limit(1);
  if (existing.length > 0 && process.env.SEED_FORCE !== '1') {
    console.error(
      '\n⚠  Database already has data. Refusing to overwrite.\n' +
        '   To wipe and re-seed, run: SEED_FORCE=1 npm run db:seed\n',
    );
    await pool.end();
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  await db.delete(users);

  await db.insert(users).values({
    id: DEFAULT_USER_ID,
    email: DEFAULT_EMAIL,
    name: 'Jonathan',
    passwordHash,
    // Watermark = end of previous month. Per-event settlement will replay any
    // income/expense/contribution event with date > this watermark.
    lastSettledDate: endOfPriorMonthISO(),
  });

  // Liquid accounts — total ₱370K split across the three banks.
  await db.insert(liquidAccounts).values([
    { id: 'la-bpi',   userId: DEFAULT_USER_ID, label: 'BPI',   amount: '220000', type: 'bank',   icon: 'wallet' },
    { id: 'la-bdo',   userId: DEFAULT_USER_ID, label: 'BDO',   amount: '120000', type: 'bank',   icon: 'wallet' },
    { id: 'la-gcash', userId: DEFAULT_USER_ID, label: 'GCash', amount:  '30000', type: 'wallet', icon: 'phone' },
  ]);

  // Income — lands on day-of-month. Default 31 = last day.
  await db.insert(incomeSources).values([
    {
      id: 'salary',
      userId: DEFAULT_USER_ID,
      label: 'Net Salary',
      amount: '290000',
      cadence: 'monthly',
      dayOfMonth: 31,
      category: 'employment',
      startDate: '2024-01-01',
      endDate: null,
      note: 'Hits last day of each month',
    },
    {
      id: 'motor-brother',
      userId: DEFAULT_USER_ID,
      label: 'Motor Payment from Brother',
      amount: '4150',
      cadence: 'monthly',
      dayOfMonth: 31,
      category: 'receivable',
      startDate: '2026-06-01',
      endDate: '2028-05-01',
      note: '24-month payback',
    },
  ]);

  await db.insert(incomeSplits).values([
    { id: 'is-salary-bpi',   incomeId: 'salary',        liquidId: 'la-bpi',   amount: '200000' },
    { id: 'is-salary-bdo',   incomeId: 'salary',        liquidId: 'la-bdo',   amount:  '70000' },
    { id: 'is-salary-gcash', incomeId: 'salary',        liquidId: 'la-gcash', amount:  '20000' },
    { id: 'is-motor-gcash',  incomeId: 'motor-brother', liquidId: 'la-gcash', amount:   '4150' },
  ]);

  // Expenses — assign which bank pays each one.
  // Expenses with realistic days-of-month so bank balances update accurately
  // throughout the month as each one settles.
  await db.insert(expenses).values([
    { id: 'geely',      userId: DEFAULT_USER_ID, label: 'Geely EX5 Car Loan',       amount: '32500', cadence: 'monthly', dayOfMonth:  2, startDate: null, endDate: '2030-09-01', category: 'vehicle',   icon: 'car' },
    { id: 'tithes',     userId: DEFAULT_USER_ID, label: 'Tithes & Giving',          amount: '29000', cadence: 'monthly', dayOfMonth: 15, startDate: null, endDate: null,         category: 'giving',    icon: 'heart' },
    { id: 'household',  userId: DEFAULT_USER_ID, label: 'Household Contribution',   amount: '20000', cadence: 'monthly', dayOfMonth:  1, startDate: null, endDate: null,         category: 'family',    icon: 'home' },
    { id: 'iphone',     userId: DEFAULT_USER_ID, label: 'iPhone 17 Pro Max',        amount:  '4500', cadence: 'monthly', dayOfMonth:  7, startDate: null, endDate: '2027-07-01', category: 'devices',   icon: 'phone' },
    { id: 'macbook',    userId: DEFAULT_USER_ID, label: 'MacBook Pro M5 Pro',       amount:  '6300', cadence: 'monthly', dayOfMonth: 10, startDate: null, endDate: '2028-05-01', category: 'devices',   icon: 'laptop' },
    { id: 'house-loan', userId: DEFAULT_USER_ID, label: 'Fiancée House Loan',       amount:  '6000', cadence: 'monthly', dayOfMonth:  5, startDate: null, endDate: null,         category: 'family',    icon: 'key' },
    { id: 'gym',        userId: DEFAULT_USER_ID, label: 'Gym Membership',           amount:  '2500', cadence: 'monthly', dayOfMonth:  1, startDate: null, endDate: null,         category: 'wellness',  icon: 'dumbbell' },
    { id: 'father',     userId: DEFAULT_USER_ID, label: 'Allowance for Father',     amount:  '2500', cadence: 'monthly', dayOfMonth:  1, startDate: null, endDate: null,         category: 'family',    icon: 'hand' },
    { id: 'ev',         userId: DEFAULT_USER_ID, label: 'EV Charging',              amount:  '2500', cadence: 'monthly', dayOfMonth: 15, startDate: null, endDate: null,         category: 'vehicle',   icon: 'bolt' },
    { id: 'tolls',      userId: DEFAULT_USER_ID, label: 'Tolls',                    amount:  '2500', cadence: 'monthly', dayOfMonth: 30, startDate: null, endDate: null,         category: 'vehicle',   icon: 'road' },
    { id: 'subs',       userId: DEFAULT_USER_ID, label: 'Subscriptions & Delivery', amount:  '5000', cadence: 'monthly', dayOfMonth:  5, startDate: null, endDate: null,         category: 'lifestyle', icon: 'tv',      estimated: true },
    { id: 'misc',       userId: DEFAULT_USER_ID, label: 'Luxury & Miscellaneous',   amount: '10000', cadence: 'monthly', dayOfMonth: 28, startDate: null, endDate: null,         category: 'lifestyle', icon: 'sparkle', estimated: true },
    { id: 'car-reg',    userId: DEFAULT_USER_ID, label: 'Car Registration',         amount: '12000', cadence: 'annual',  dayOfMonth: 15, startDate: '2026-03-01', endDate: null, category: 'vehicle',   icon: 'car' },
  ]);

  await db.insert(expenseSplits).values([
    { id: 'es-geely-bpi',     expenseId: 'geely',      liquidId: 'la-bpi',   amount: '32500' },
    { id: 'es-tithes-bpi',    expenseId: 'tithes',     liquidId: 'la-bpi',   amount: '29000' },
    { id: 'es-household-bdo', expenseId: 'household',  liquidId: 'la-bdo',   amount: '20000' },
    { id: 'es-iphone-bpi',    expenseId: 'iphone',     liquidId: 'la-bpi',   amount:  '4500' },
    { id: 'es-macbook-bdo',   expenseId: 'macbook',    liquidId: 'la-bdo',   amount:  '6300' },
    { id: 'es-houseloan-bdo', expenseId: 'house-loan', liquidId: 'la-bdo',   amount:  '6000' },
    { id: 'es-gym-gcash',     expenseId: 'gym',        liquidId: 'la-gcash', amount:  '2500' },
    { id: 'es-father-gcash',  expenseId: 'father',     liquidId: 'la-gcash', amount:  '2500' },
    { id: 'es-ev-bdo',        expenseId: 'ev',         liquidId: 'la-bdo',   amount:  '2500' },
    { id: 'es-tolls-gcash',   expenseId: 'tolls',      liquidId: 'la-gcash', amount:  '2500' },
    { id: 'es-subs-bpi',      expenseId: 'subs',       liquidId: 'la-bpi',   amount:  '5000' },
    { id: 'es-misc-bpi',      expenseId: 'misc',       liquidId: 'la-bpi',   amount: '10000' },
  ]);

  // Goals categorized by kind:
  //   spending  → wedding (₱50K already paid out, NOT in net worth)
  //   saving    → emergency fund, house down payment (set aside, IN net worth)
  //   investment → ₱1M portfolio target (set aside for investing, IN net worth)
  await db.insert(goals).values([
    { id: 'wedding',    userId: DEFAULT_USER_ID, label: 'Wedding',                kind: 'spending',   targetDate: '2027-02-25', targetAmount:  '600000', savedAmount: '50000', priority: 'primary', icon: 'ring' },
    { id: 'emergency',  userId: DEFAULT_USER_ID, label: '6-Month Emergency Fund', kind: 'saving',     targetDate: '2027-12-01', targetAmount:  '600000', savedAmount:     '0', priority: 'high',    icon: 'flame' },
    { id: 'invest-1m',  userId: DEFAULT_USER_ID, label: 'Investment Portfolio',   kind: 'investment', targetDate: '2028-12-01', targetAmount: '1000000', savedAmount:     '0', priority: 'medium',  icon: 'trend' },
    { id: 'house-down', userId: DEFAULT_USER_ID, label: 'House Down Payment',     kind: 'saving',     targetDate: '2030-01-01', targetAmount: '2000000', savedAmount:     '0', priority: 'future',  icon: 'home' },
  ]);

  await db.insert(goalBreakdown).values([
    { id: 'wed-venue',    goalId: 'wedding', label: 'Venue & Reception',  amount: '200000', status: 'planned', sortOrder: 1 },
    { id: 'wed-catering', goalId: 'wedding', label: 'Catering & Bar',     amount: '150000', status: 'planned', sortOrder: 2 },
    { id: 'wed-photo',    goalId: 'wedding', label: 'Photo & Video',      amount:  '70000', status: 'planned', sortOrder: 3 },
    { id: 'wed-attire',   goalId: 'wedding', label: 'Attire & Beauty',    amount:  '50000', status: 'planned', sortOrder: 4 },
    { id: 'wed-decor',    goalId: 'wedding', label: 'Flowers & Decor',    amount:  '50000', status: 'planned', sortOrder: 5 },
    { id: 'wed-coord',    goalId: 'wedding', label: 'Coordination',       amount:  '30000', status: 'planned', sortOrder: 6 },
    { id: 'wed-rings',    goalId: 'wedding', label: 'Rings & Stationery', amount:  '30000', status: 'planned', sortOrder: 7 },
    { id: 'wed-buffer',   goalId: 'wedding', label: 'Contingency Buffer', amount:  '20000', status: 'planned', sortOrder: 8 },
  ]);

  // Monthly contribution plans — what moves from banks into each goal each month.
  // Wedding: ₱50K/mo total (BDO 25K + BPI 15K + GCash 10K) → hits ₱600K by Feb 2027.
  // Emergency: ₱20K/mo from BPI. Invest-1M: ₱10K/mo from BDO.
  await db.insert(goalContributions).values([
    { id: 'gc-wedding-bdo',   goalId: 'wedding',    liquidId: 'la-bdo',   amount: '25000' },
    { id: 'gc-wedding-bpi',   goalId: 'wedding',    liquidId: 'la-bpi',   amount: '15000' },
    { id: 'gc-wedding-gcash', goalId: 'wedding',    liquidId: 'la-gcash', amount: '10000' },
    { id: 'gc-emerg-bpi',     goalId: 'emergency',  liquidId: 'la-bpi',   amount: '20000' },
    { id: 'gc-invest-bdo',    goalId: 'invest-1m',  liquidId: 'la-bdo',   amount: '10000' },
  ]);

  console.log(`Done. Sign in with: ${DEFAULT_EMAIL} / ${DEFAULT_PASSWORD}`);
  console.log('  Liquid: BPI 220K + BDO 120K + GCash 30K = 370K');
  console.log('  Net worth = 370K  (wedding 50K already spent, not in NW)');
  console.log('  Monthly: salary 290K + brother 4K | expenses 123K | goal contribs 80K');
  console.log('  Plus: ₱12K annual car reg in March');
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
