import { useState } from 'react';
import type { FormEvent } from 'react';

const MIN_PASSWORD_LENGTH = 8;

interface PasswordFormProps {
  onChange: (current: string, next: string) => Promise<boolean>;
  disabled: boolean;
}

// Changes the password. The form clears only when the change succeeds.
export default function PasswordForm({ onChange, disabled }: PasswordFormProps) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!current || !next) {
      setError('Enter your current and new password.');
      return;
    }
    if (next.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters for the new password.`);
      return;
    }
    if (next !== confirm) {
      setError('The new passwords do not match.');
      return;
    }
    setError('');
    const ok = await onChange(current, next);
    if (ok) {
      setCurrent('');
      setNext('');
      setConfirm('');
    }
  };

  const inputClass = 'rounded-md border border-line bg-surface px-3 py-2 text-sm';

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="password-h">
      <h2 id="password-h" className="text-lg text-ink">
        Password
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Current password
          <input
            type="password"
            autoComplete="current-password"
            className={inputClass}
            value={current}
            disabled={disabled}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          New password
          <input
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={next}
            disabled={disabled}
            onChange={(e) => setNext(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Confirm new password
          <input
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={confirm}
            disabled={disabled}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <div>
          <button
            type="submit"
            disabled={disabled}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            Change password
          </button>
        </div>
      </form>
    </section>
  );
}
