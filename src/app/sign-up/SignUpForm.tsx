'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { signUpAction, type SignUpState } from './actions';

const initial: SignUpState = {};

export function SignUpForm() {
  const [state, action] = useFormState(signUpAction, initial);
  return (
    <form action={action} className="space-y-3">
      <Field name="name" type="text" placeholder="Your name" label="Name" />
      <Field name="email" type="email" placeholder="you@example.com" label="Email" />
      <Field name="password" type="password" placeholder="at least 6 chars" label="Password" />
      {state?.error && (
        <div className="text-[12px] text-[var(--danger)] font-mono">{state.error}</div>
      )}
      <SubmitButton />
    </form>
  );
}

function Field({
  name,
  type,
  placeholder,
  label,
}: {
  name: string;
  type: string;
  placeholder: string;
  label: string;
}) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={type === 'password' ? 'new-password' : type === 'email' ? 'email' : 'name'}
        className="mt-1.5 w-full h-11 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[14px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
      />
    </label>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[14px] disabled:opacity-50"
    >
      {pending ? 'Creating account…' : 'Create account'}
    </button>
  );
}
