import type { Metadata } from 'next';
import Link from 'next/link';
import { LandingEffects } from './LandingEffects';
import { MobileMenu } from './MobileMenu';
import './landing.css';

export const metadata: Metadata = {
  title: 'Mission Control — Personal Finance for the Long Game',
  description:
    'A mission-control dashboard for your money. Track income, expenses, tithes, investments and life goals — all built around the dates that matter.',
  openGraph: {
    title: 'Mission Control — Personal Finance for the Long Game',
    description:
      'Track income, expenses, tithes, investments and life goals — all built around the dates that matter.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mission Control — Personal Finance for the Long Game',
    description:
      'Track income, expenses, tithes, investments and life goals — all built around the dates that matter.',
  },
};

const tickerItems: { v: string; l: string; accent?: boolean; coral?: boolean }[] = [
  { v: '₱294,150', l: 'monthly income', accent: true },
  { v: '₱123,300', l: 'fixed expenses' },
  { v: '₱29,000', l: 'tithes', coral: true },
  { v: '+₱170,850', l: 'net cash flow', accent: true },
  { v: '58%', l: 'savings rate', accent: true },
  { v: '₱450K', l: 'liquid savings' },
  { v: '₱300K', l: 'wedding fund' },
  { v: '₱600K', l: 'wedding target' },
  { v: '273', l: 'days to wedding' },
  { v: '11', l: 'fixed commitments' },
  { v: '6', l: 'expense categories' },
  { v: '4', l: 'active goals' },
  { v: '5', l: 'investment holdings' },
  { v: '+7.4%', l: 'avg YTD return', accent: true },
  { v: 'FEB 25 2027', l: 'next milestone' },
];

const ArrowRight = ({ size = 12 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 5l7 7-7 7" />
  </svg>
);

export default function LandingPage() {
  return (
    <div className="landing">
      <LandingEffects />

      {/* Background layers */}
      <div className="bg-layer" aria-hidden="true">
        <div className="bg-glow" />
        <div className="bg-grid" />
        <div className="bg-noise" />
      </div>
      <div className="spotlight" id="spotlight" aria-hidden="true" />

      {/* HEADER */}
      <header className="site-header" id="site-header">
        <a href="#top" className="logo" aria-label="Mission Control — home">
          <span className="logo-mark" aria-hidden="true">M</span>
          <span>Mission Control</span>
        </a>
        <nav className="main-nav" aria-label="Primary">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#wedding">Wedding goal</a>
          <a href="#principles">Principles</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="header-actions">
          <Link href="/sign-in" className="btn btn-ghost">
            Sign in
          </Link>
          <Link href="/dashboard" className="btn btn-primary" aria-label="Open Dashboard">
            Open Dashboard
            <ArrowRight />
          </Link>
          <MobileMenu />
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="top">
        <div className="container">
          <div className="hero-grid">
            <div data-reveal-stagger>
              <div className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                PERSONAL FINANCE · v1.0 LIVE
              </div>
              <h1>
                Take command
                <br />
                of every <span className="serif-italic accent-text">peso.</span>
              </h1>
              <p className="hero-lead">
                A mission-control dashboard for your money. Track income, expenses, tithes, investments and life goals —
                all built around the dates that matter.
              </p>
              <div className="hero-cta">
                <Link href="/dashboard" className="btn btn-primary btn-lg">
                  Open your Dashboard
                  <ArrowRight size={14} />
                </Link>
                <Link href="/sign-in" className="btn btn-outline btn-lg">
                  Sign in
                </Link>
              </div>
              <div className="hero-trust">
                <div>
                  <b className="mono tnum" data-count-to="450000" data-prefix="₱">
                    ₱0
                  </b>
                  <div>tracked savings</div>
                </div>
                <div>
                  <b className="mono tnum" data-count-to="4">
                    0
                  </b>
                  <div>active goals</div>
                </div>
                <div>
                  <b className="mono tnum" data-count-to="273" id="hero-days">
                    0
                  </b>
                  <div>days to wedding</div>
                </div>
                <div>
                  <b className="mono tnum" data-count-to="58" data-suffix="%">
                    0%
                  </b>
                  <div>savings rate</div>
                </div>
              </div>
            </div>

            {/* Phone mockup */}
            <div className="phone-mock" id="phone-mock" aria-hidden="true">
              <div className="phone-shell">
                <div className="phone-screen">
                  <div className="phone-notch" />
                  <div className="ph-bar">
                    <span>9:41</span>
                    <span>● ● ●</span>
                  </div>
                  <div className="ph-content">
                    <div className="ph-eyebrow">
                      <span className="dot" />
                      MAY · 2026
                    </div>
                    <div className="ph-greeting">Good evening</div>

                    <div className="ph-headline-eyebrow">CASH FLOW · THIS MONTH</div>
                    <div className="ph-headline tnum">+₱170,850</div>
                    <div className="ph-headline-sub">₱294,150 in · ₱123,300 out · 58% saved</div>

                    {/* Wedding card */}
                    <div className="ph-wedding">
                      <svg className="ph-ring" viewBox="0 0 60 60">
                        <circle cx="30" cy="30" r="26" stroke="var(--surface-hi)" strokeWidth="5" fill="none" />
                        <circle
                          cx="30"
                          cy="30"
                          r="26"
                          stroke="var(--accent)"
                          strokeWidth="5"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray="163.4"
                          strokeDashoffset="81.7"
                          transform="rotate(-90 30 30)"
                        />
                        <text
                          x="30"
                          y="33"
                          textAnchor="middle"
                          fontFamily="JetBrains Mono"
                          fontSize="13"
                          fill="var(--fg)"
                          fontWeight="500"
                        >
                          50%
                        </text>
                      </svg>
                      <div className="ph-wedding-eyebrow">◆ PRIMARY GOAL</div>
                      <div className="ph-wedding-title">Wedding</div>
                      <div className="ph-wedding-date">25 · FEB · 2027</div>
                      <div className="ph-countdown">
                        <div className="ph-count-cell">
                          <div className="ph-count-num tnum">9</div>
                          <div className="ph-count-label">months</div>
                        </div>
                        <div className="ph-count-cell">
                          <div className="ph-count-num tnum">39</div>
                          <div className="ph-count-label">weeks</div>
                        </div>
                        <div className="ph-count-cell">
                          <div className="ph-count-num tnum" id="phoneDays">
                            273
                          </div>
                          <div className="ph-count-label">days</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <div className="phone-badge badge-1 lime">
                <span className="b-icon">↑</span>
                <div>
                  <div className="b-label">Net Cash Flow</div>
                  <div className="b-value tnum">+₱170,850</div>
                </div>
              </div>
              <div className="phone-badge badge-2 coral">
                <span className="b-icon">♡</span>
                <div>
                  <div className="b-label">Tithes</div>
                  <div className="b-value tnum">₱29,000</div>
                </div>
              </div>
              <div className="phone-badge badge-3">
                <span className="b-icon">◆</span>
                <div>
                  <div className="b-label">Wedding Fund</div>
                  <div className="b-value tnum">₱300K / ₱600K</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((it, i) => (
            <span className="ticker-item" key={i}>
              <b
                className={it.accent ? 'accent' : ''}
                style={it.coral ? { color: 'var(--coral)' } : undefined}
              >
                {it.v}
              </b>
              {it.l.toUpperCase()}
              <span className="sep">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* STATS / NUMBERS */}
      <section id="numbers">
        <div className="container">
          <div data-reveal>
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              BY THE NUMBERS
            </div>
            <h2>
              Your finances,{' '}
              <span className="serif" style={{ fontStyle: 'italic' }}>
                measured.
              </span>
            </h2>
            <p className="section-lead">
              Real numbers from the seed dataset. Every value updates live as you log income, expenses, and contributions.
            </p>
          </div>

          <div className="stats-grid" data-reveal-stagger>
            <div className="stat">
              <div className="stat-label">Monthly Income</div>
              <div className="stat-value tnum" data-count-to="294150" data-prefix="₱">
                ₱0
              </div>
              <div className="stat-sub">
                Salary + receivables
                <br />
                across 2 sources
              </div>
            </div>
            <div className="stat">
              <div className="stat-label">Fixed Expenses</div>
              <div className="stat-value tnum" data-count-to="123300" data-prefix="₱">
                ₱0
              </div>
              <div className="stat-sub">
                11 commitments
                <br />
                across 6 categories
              </div>
            </div>
            <div className="stat">
              <div className="stat-label">Net Cash Flow</div>
              <div className="stat-value accent tnum" data-count-to="170850" data-prefix="+₱">
                +₱0
              </div>
              <div className="stat-sub">
                Free to allocate
                <br />
                to goals &amp; investments
              </div>
            </div>
            <div className="stat">
              <div className="stat-label">Savings Rate</div>
              <div className="stat-value accent tnum" data-count-to="58" data-suffix="%">
                0%
              </div>
              <div className="stat-sub">
                Of net income
                <br />
                routed to long-term goals
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features">
        <div className="container">
          <div data-reveal>
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              WHAT&apos;S INSIDE
            </div>
            <h2>
              Six surfaces,{' '}
              <span className="serif" style={{ fontStyle: 'italic' }}>
                one system.
              </span>
            </h2>
            <p className="section-lead">
              Every screen earns its place. No bloat, no upsells — built around the things you actually do with money
              each month.
            </p>
          </div>

          <div className="features" data-reveal-stagger>
            <div className="feature-card">
              <div className="feature-glow" aria-hidden="true" />
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 11.5 12 4l9 7.5M5 10v10h14V10" />
                </svg>
              </div>
              <h3 className="feature-title">Dashboard</h3>
              <p className="feature-desc">
                Net cash flow at a glance, wedding hero card, KPI sparklines, AI-style insights about expenses ending
                soon.
              </p>
              <div className="feature-meta">
                <span className="accent">↑</span> ₱170,850 cash flow visible at-a-glance
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-glow" aria-hidden="true" />
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 7V5a2 2 0 0 1 2-2h11M17 14h.01" />
                </svg>
              </div>
              <h3 className="feature-title">Spend</h3>
              <p className="feature-desc">
                Every fixed expense, its category, and exactly when it ends. Find what&apos;s &quot;coming free&quot; so you can
                pre-allocate the relief.
              </p>
              <div className="feature-meta">
                <span className="accent">●</span> 6 categories, 11 line items
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-glow" aria-hidden="true" />
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
                </svg>
              </div>
              <h3 className="feature-title">Goals</h3>
              <p className="feature-desc">
                Every goal has a date and a target. The system tells you exactly what monthly contribution keeps you on
                pace — and warns you when you drift.
              </p>
              <div className="feature-meta">
                <span className="accent">◆</span> Wedding · Emergency · Investments · House
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-glow" aria-hidden="true" />
              <div
                className="feature-icon"
                aria-hidden="true"
                style={{
                  background: 'oklch(0.78 0.18 25 / 0.1)',
                  color: 'var(--coral)',
                  borderColor: 'oklch(0.78 0.18 25 / 0.3)',
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 21s-7-4.5-9.5-9.5A5 5 0 0 1 12 5.5 5 5 0 0 1 21.5 11.5C19 16.5 12 21 12 21z" />
                </svg>
              </div>
              <h3 className="feature-title">Tithes &amp; Giving</h3>
              <p className="feature-desc">
                Sacred-first design. Tithes get their own celebrated widget on Home — not buried in the expense list.
              </p>
              <div className="feature-meta" style={{ color: 'var(--coral)' }}>
                ♡ ₱29,000/mo · ₱348K/yr
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-glow" aria-hidden="true" />
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 17 9 11l4 4 8-8M21 7h-5M21 7v5" />
                </svg>
              </div>
              <h3 className="feature-title">Invest</h3>
              <p className="feature-desc">
                Track MP2, S&amp;P 500 ETFs, blue-chips, T-bills, and even crypto allocations. Monthly contributions, YTD
                returns, allocation visualization.
              </p>
              <div className="feature-meta">
                <span className="accent">↑</span> Avg +7.4% YTD across 5 holdings
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-glow" aria-hidden="true" />
              <div className="feature-icon" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3v18h18M7 14l3-3 4 4 6-7" />
                </svg>
              </div>
              <h3 className="feature-title">Forecast</h3>
              <p className="feature-desc">
                A 36-month projection of your running balance. See exactly when the Geely loan ends, when iPhone is paid
                off, and when the next ₱500K lands.
              </p>
              <div className="feature-meta">
                <span className="accent">→</span> 36 months ahead, month by month
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how">
        <div className="container">
          <div data-reveal>
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              HOW IT WORKS
            </div>
            <h2>
              From paycheck to{' '}
              <span className="serif" style={{ fontStyle: 'italic' }}>
                plan
              </span>
              , in four steps.
            </h2>
          </div>

          <div className="how-grid">
            <div className="step-list" data-reveal-stagger>
              <div className="step">
                <div className="step-num">01</div>
                <div>
                  <div className="step-title">Log every inflow</div>
                  <div className="step-desc">
                    Salary, side income, receivables — with start/end dates so the system knows when each one becomes
                    active or stops.
                  </div>
                </div>
              </div>
              <div className="step">
                <div className="step-num">02</div>
                <div>
                  <div className="step-title">Define your commitments</div>
                  <div className="step-desc">
                    Fixed expenses with categories and end dates. The system computes what&apos;s recurring, what&apos;s ending,
                    and what&apos;s &quot;coming free&quot;.
                  </div>
                </div>
              </div>
              <div className="step">
                <div className="step-num">03</div>
                <div>
                  <div className="step-title">Set goals with deadlines</div>
                  <div className="step-desc">
                    Wedding, emergency fund, investments. Each gets a target amount, a target date, and a budget
                    breakdown. The math auto-computes your monthly pace.
                  </div>
                </div>
              </div>
              <div className="step">
                <div className="step-num">04</div>
                <div>
                  <div className="step-title">Watch the forecast</div>
                  <div className="step-desc">
                    36-month rolling projection. Every month-end settlement is automatic — income lands, expenses
                    settle, goal contributions move.
                  </div>
                </div>
              </div>
            </div>

            <div data-reveal>
              <div className="terminal">
                <div className="term-bar">
                  <span className="term-dot r" />
                  <span className="term-dot y" />
                  <span className="term-dot g" />
                  <span className="term-title">mission-control — settlement.ts</span>
                </div>
                <div className="term-body">
                  <span className="cmt">{`// monthly settlement — runs automatically at month-end`}</span>
                  <br />
                  <span className="key">const</span> result = <span className="key">await</span>{' '}
                  <span className="str">runDueSettlements</span>(userId);
                  <br />
                  <br />
                  <span className="cmt">{`// →`}</span> income.<span className="key">land</span>(
                  <span className="str">&apos;salary&apos;</span>): <span className="num">₱290,000</span>
                  <br />
                  <span className="cmt">{`// →`}</span> income.<span className="key">land</span>(
                  <span className="str">&apos;motor-brother&apos;</span>): <span className="num">₱4,150</span>
                  <br />
                  <span className="cmt">{`// →`}</span> expenses.<span className="key">settle</span>():{' '}
                  <span className="num">−₱123,300</span>
                  <br />
                  <span className="cmt">{`// →`}</span> goals.<span className="key">contribute</span>(
                  <span className="str">&apos;wedding&apos;</span>): <span className="num">+₱33,334</span>
                  <br />
                  <span className="cmt">{`// →`}</span> goals.<span className="key">contribute</span>(
                  <span className="str">&apos;emergency&apos;</span>): <span className="num">+₱20,000</span>
                  <br />
                  <br />
                  <span className="term-prompt">$</span> ready for next month
                  <span className="term-cursor" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WEDDING CALLOUT */}
      <section id="wedding" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="wedding-callout" data-reveal>
            <div className="wc-grid">
              <div>
                <div className="wc-date">PRIMARY GOAL · 25 FEBRUARY 2027</div>
                <h2 className="wc-title">
                  The wedding,
                  <br />9 months out.
                </h2>
                <p className="wc-lead">
                  Built first for one personal use case: a real wedding budget against a real timeline. The math behind
                  the hero card is the same engine that powers every other goal — just dressed for the occasion.
                </p>
                <div className="wc-counter">
                  <div className="wc-count">
                    <div className="wc-count-num tnum" id="wd-months">
                      9
                    </div>
                    <div className="wc-count-lbl">months</div>
                  </div>
                  <div className="wc-count">
                    <div className="wc-count-num tnum" id="wd-weeks">
                      39
                    </div>
                    <div className="wc-count-lbl">weeks</div>
                  </div>
                  <div className="wc-count">
                    <div className="wc-count-num tnum" id="wd-days">
                      273
                    </div>
                    <div className="wc-count-lbl">days</div>
                  </div>
                  <div className="wc-count">
                    <div className="wc-count-num tnum" id="wd-hours">
                      6,552
                    </div>
                    <div className="wc-count-lbl">hours</div>
                  </div>
                </div>
              </div>

              <div className="wc-budget-card">
                <div className="wc-budget-title">
                  <span>Budget Allocation</span>
                  <span className="mono">₱600K</span>
                </div>
                {[
                  { lbl: 'Venue & Reception', amt: '₱200,000', pct: 100 },
                  { lbl: 'Catering & Bar', amt: '₱150,000', pct: 75 },
                  { lbl: 'Photo & Video', amt: '₱70,000', pct: 35 },
                  { lbl: 'Attire & Beauty', amt: '₱50,000', pct: 25 },
                  { lbl: 'Flowers & Decor', amt: '₱50,000', pct: 25 },
                  { lbl: 'Coordination', amt: '₱30,000', pct: 15 },
                  { lbl: 'Rings & Stationery', amt: '₱30,000', pct: 15 },
                  { lbl: 'Contingency Buffer', amt: '₱20,000', pct: 10 },
                ].map((r) => (
                  <div className="wc-budget-row" key={r.lbl}>
                    <span className="lbl">{r.lbl}</span>
                    <span className="bar">
                      <span className="fill" style={{ width: `${r.pct}%` }} />
                    </span>
                    <span className="amt tnum">{r.amt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section id="principles">
        <div className="container">
          <div data-reveal>
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              PRINCIPLES
            </div>
            <h2>
              Built like it{' '}
              <span className="serif" style={{ fontStyle: 'italic' }}>
                matters.
              </span>
            </h2>
            <p className="section-lead">
              Personal-finance tools tend to either be too generic to be useful, or too opinionated to be yours. This is
              built for one user — and that user might be you.
            </p>
          </div>

          <div className="principles" data-reveal-stagger>
            <div className="principle">
              <div className="principle-num">01</div>
              <h3 className="principle-title">Sacred first</h3>
              <p className="principle-desc">
                Tithes, family contributions, and giving aren&apos;t expenses to be optimized away — they get top billing
                on Home.
              </p>
            </div>
            <div className="principle">
              <div className="principle-num">02</div>
              <h3 className="principle-title">Dates over averages</h3>
              <p className="principle-desc">
                &quot;Average monthly savings&quot; is a lie. Real life has end-dates: the iPhone payment ends, the wedding
                happens. The system tracks dates.
              </p>
            </div>
            <div className="principle">
              <div className="principle-num">03</div>
              <h3 className="principle-title">Your data, your machine</h3>
              <p className="principle-desc">
                Self-hostable. Postgres + Next.js. Drop it on Vercel or your own box. No vendor lock-in, no third-party
                trackers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq">
        <div className="container">
          <div data-reveal>
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              QUESTIONS
            </div>
            <h2>
              Frequently{' '}
              <span className="serif" style={{ fontStyle: 'italic' }}>
                asked.
              </span>
            </h2>
          </div>

          <div className="faq" data-reveal-stagger>
            {[
              {
                q: 'Is this app free?',
                a: (
                  <>
                    Yes. The codebase is open and self-hostable. You&apos;ll need a Postgres database (Neon, Supabase, or
                    your own) and a place to host Next.js (Vercel free tier works). No subscription, no paywall.
                  </>
                ),
              },
              {
                q: 'What currency does it support?',
                a: (
                  <>
                    PHP (₱) by default. The formatting helpers in <code>src/lib/format.ts</code> are locale-aware — swap
                    the symbol and locale and you&apos;re set up for another currency. Multi-currency on a single account
                    is a future feature.
                  </>
                ),
              },
              {
                q: 'Can I connect my bank?',
                a: (
                  <>
                    Not in v1. The system is designed around predictable monthly inflows (salary, allowances,
                    receivables) and fixed commitments — not transactional bank feeds. Manual entry is intentional: it
                    keeps you intentional.
                  </>
                ),
              },
              {
                q: 'How does month-end settlement work?',
                a: (
                  <>
                    On the first run of each month, the system idempotently applies your scheduled income, settles
                    fixed expenses, and routes goal contributions from your liquid accounts to each goal&apos;s saved
                    balance. It&apos;s safe to refresh the dashboard repeatedly — each month-end only fires once.
                  </>
                ),
              },
              {
                q: 'What if my situation changes?',
                a: (
                  <>
                    Every record (income source, expense, goal, investment) is editable. Change an end-date and the
                    forecast recomputes immediately. Add a new goal mid-year and the pace adjusts.
                  </>
                ),
              },
              {
                q: "Where's the data stored?",
                a: (
                  <>
                    In your Postgres database. The schema is in <code>src/lib/db/schema.ts</code> — fully visible, fully
                    yours. NextAuth handles auth with hashed credentials.
                  </>
                ),
              },
            ].map((item) => (
              <details className="faq-item" key={item.q}>
                <summary className="faq-q">
                  <span>{item.q}</span>
                  <span className="faq-toggle" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="faq-a">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container" data-reveal>
          <h2 className="cta-title">
            Stop guessing.
            <br />
            <span className="serif">Start commanding.</span>
          </h2>
          <p className="cta-lead">
            The dashboard is waiting. Sign in or jump straight in — your money will thank you.
          </p>
          <div className="cta-buttons">
            <Link href="/dashboard" className="btn btn-primary btn-lg">
              Open Dashboard
              <ArrowRight size={14} />
            </Link>
            <Link href="/sign-in" className="btn btn-outline btn-lg">
              Sign in
            </Link>
          </div>
        </div>
        <div className="watermark" aria-hidden="true">
          Mission&nbsp;Control
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#top" className="logo" aria-label="Mission Control — home">
              <span className="logo-mark" aria-hidden="true">M</span>
              <span>Mission Control</span>
            </a>
            <p>A futuristic personal-finance dashboard. Built for one user. Yours, if you&apos;d like it.</p>
          </div>
          <div className="footer-col">
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#wedding">Wedding goal</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="footer-col">
            <h4>Dashboard</h4>
            <Link href="/dashboard">Home</Link>
            <Link href="/spend">Spend</Link>
            <Link href="/goals">Goals</Link>
            <Link href="/invest">Invest</Link>
            <Link href="/forecast">Forecast</Link>
          </div>
          <div className="footer-col">
            <h4>Tech</h4>
            <span>Next.js 14</span>
            <span>Postgres + Drizzle</span>
            <span>NextAuth v5</span>
            <span>Tailwind CSS</span>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link href="/sign-in">Sign in</Link>
            <Link href="/sign-up">Create account</Link>
            <Link href="/dashboard">Open Dashboard</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <div>© 2026 MISSION CONTROL · BUILT IN MANILA</div>
          <div>v1.0.0 · MIT LICENSE</div>
        </div>
      </footer>
    </div>
  );
}
