'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/Icon';

interface Tab {
  href: string;
  label: string;
  icon: IconName;
}

const TABS: Tab[] = [
  { href: '/dashboard', label: 'Home', icon: 'home' },
  { href: '/spend', label: 'Spend', icon: 'wallet' },
  { href: '/goals', label: 'Goals', icon: 'target' },
  { href: '/forecast', label: 'Forecast', icon: 'chart' },
  { href: '/invest', label: 'Invest', icon: 'trend' },
  { href: '/you', label: 'You', icon: 'eye' },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/');
}

export function SideNav() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1">
        Mission Control
      </div>
      <div className="text-[18px] font-medium text-[var(--fg)] mb-8">Expense Tracker</div>
      <nav className="space-y-1">
        {TABS.map((t) => {
          const active = isActive(pathname, t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex items-center gap-3 px-3 h-10 rounded-xl transition ${
                active
                  ? 'bg-[var(--accent-bg)] text-[var(--accent)] border border-[var(--accent-border)]'
                  : 'text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hi)]'
              }`}
            >
              <Icon name={t.icon} size={18} strokeWidth={active ? 2 : 1.5} />
              <span className="text-[13px] font-medium">{t.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-6 text-[10px] font-mono uppercase tracking-[0.15em] text-[var(--muted)]">
        v0.1 · Drizzle + Next
      </div>
    </aside>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <div className="tab-bar lg:hidden">
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Link key={t.href} href={t.href} data-active={active} className="tab-btn">
            <Icon name={t.icon} size={18} strokeWidth={active ? 2 : 1.5} />
            <span>{t.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
