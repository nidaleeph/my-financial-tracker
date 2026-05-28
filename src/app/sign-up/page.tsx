import Link from 'next/link';
import { SignUpForm } from './SignUpForm';

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-10 canvas-bg">
      <div className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-2">
          Mission Control
        </div>
        <h1 className="text-2xl font-medium tracking-tight text-[var(--fg)] mb-1">
          Create your account
        </h1>
        <p className="text-[13px] text-[var(--muted)] mb-6">
          Start tracking your finances in seconds.
        </p>
        <SignUpForm />
        <div className="text-[12px] text-[var(--muted)] mt-5 text-center">
          Already have an account?{' '}
          <Link href="/sign-in" className="text-[var(--accent)]">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
