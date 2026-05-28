import Link from 'next/link';
import { SignInForm } from './SignInForm';

interface Props {
  searchParams: { callbackUrl?: string };
}

export default function SignInPage({ searchParams }: Props) {
  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-10 canvas-bg">
      <div className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-2">
          Mission Control
        </div>
        <h1 className="text-2xl font-medium tracking-tight text-[var(--fg)] mb-1">
          Welcome back
        </h1>
        <p className="text-[13px] text-[var(--muted)] mb-6">
          Sign in to continue to your dashboard.
        </p>
        <SignInForm callbackUrl={searchParams.callbackUrl ?? '/dashboard'} />
        <div className="text-[12px] text-[var(--muted)] mt-5 text-center">
          New here?{' '}
          <Link href="/sign-up" className="text-[var(--accent)]">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
