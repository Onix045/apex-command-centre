import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthShell, TextField } from '../../components';
import { ROUTES, TEAMS } from '../../config';
import { useUser } from '../../hooks';
import { signUp } from '../../utils/serverProvider';

const MIN_PASSWORD_LENGTH = 8;

// Returns the first problem with the form, or null when every field is valid.
const validate = (name: string, email: string, password: string, confirm: string): string | null => {
  if (!name.trim()) return 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Enter a valid email address.';
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.`;
  if (password !== confirm) return 'The two passwords do not match.';
  return null;
};

export default function SignUpPage() {
  const { user, signIn: storeUser } = useUser();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [title, setTitle] = useState('');
  const [team, setTeam] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={ROUTES.dashboard} replace />;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const problem = validate(name, email, password, confirm);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const created = await signUp({ name, email, password, title, team: team || null });
      storeUser(created);
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account.');
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Set up access to the Command Centre."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.signIn} className="font-medium text-ink hover:text-brand">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <TextField id="sign-up-name" label="Full name" value={name} onChange={setName} autoComplete="name" />
        <TextField
          id="sign-up-email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <TextField
          id="sign-up-title"
          label="Job title (for example Engineer, PM, QA tester)"
          value={title}
          onChange={setTitle}
          autoComplete="organization-title"
        />
        <label className="flex flex-col gap-2">
          <span className="text-base font-medium text-ink">Team</span>
          <select
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            className="rounded-lg border border-line bg-canvas px-4 py-3 text-base text-ink outline-none focus:border-brand"
          >
            <option value="">No team yet</option>
            {TEAMS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <TextField
          id="sign-up-password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        <TextField
          id="sign-up-confirm"
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
        />
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand px-4 py-3 text-base font-semibold text-white transition hover:bg-brand/90 disabled:opacity-60"
        >
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
