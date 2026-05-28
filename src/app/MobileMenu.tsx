'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
  { href: '#wedding', label: 'Wedding goal' },
  { href: '#principles', label: 'Principles' },
  { href: '#faq', label: 'FAQ' },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const drawer = (
    <div
      className="landing mobile-drawer"
      data-open={open}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div className="mobile-drawer-head">
        <a href="#top" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-mark">M</span>
          <span>Mission Control</span>
        </a>
        <button
          type="button"
          className="menu-toggle"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 6l12 12M6 18L18 6" />
          </svg>
        </button>
      </div>

      <nav className="mobile-drawer-nav">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
      </nav>

      <div className="mobile-drawer-cta">
        <Link href="/sign-in" className="btn btn-outline btn-lg" onClick={() => setOpen(false)}>
          Sign in
        </Link>
        <Link href="/dashboard" className="btn btn-primary btn-lg" onClick={() => setOpen(false)}>
          Open Dashboard
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        className="menu-toggle"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {mounted ? createPortal(drawer, document.body) : null}
    </>
  );
}
