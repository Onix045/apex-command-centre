import { useState } from 'react';
import { PageHeader } from '../../components';
import { useUser } from '../../hooks';
import type { User, UserPreferences } from '../../local-database';
import { changePassword, updateUser } from '../../utils/serverProvider';
import DetailsForm from './components/details-form';
import PasswordForm from './components/password-form';
import PreferencesForm from './components/preferences-form';
import ProfileCard from './components/profile-card';
import ResponsibilitiesCard from './components/responsibilities-card';

// Your account: details, responsibilities, notification preferences, password and sign-out.
export default function Profile() {
  const { user, refresh, signOut } = useUser();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  // Runs one change, shows the result, and returns true on success.
  const run = async (action: () => Promise<unknown>, successText: string, failText: string): Promise<boolean> => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      await action();
      setMessage(successText);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : failText);
      return false;
    } finally {
      setBusy(false);
    }
  };

  // Saves profile fields, then replaces the stored user so the header updates.
  const save = (patch: Partial<User>, successText: string) =>
    run(async () => refresh(await updateUser(user.id, patch)), successText, 'Could not save.');

  const savePassword = (current: string, next: string) =>
    run(() => changePassword(user.id, current, next), 'Password changed.', 'Could not change the password.');

  return (
    <>
      <PageHeader title="Profile" description="Your details, responsibilities, notification preferences and password." />

      {message && <p className="mb-4 text-sm text-emerald-300">{message}</p>}
      {error && (
        <p role="alert" className="mb-4 rounded-md border border-brand/50 bg-brand/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-4">
        <ProfileCard user={user} />

        <div className="grid gap-4 xl:grid-cols-2">
          <ResponsibilitiesCard />
          <DetailsForm user={user} disabled={busy} onSave={(patch) => save(patch, 'Details saved.')} />
          <PreferencesForm
            user={user}
            disabled={busy}
            onSave={(preferences: UserPreferences) => save({ preferences }, 'Preferences saved.')}
          />
          <PasswordForm disabled={busy} onChange={savePassword} />

          <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="session-h">
            <h2 id="session-h" className="text-lg text-ink">
              Session
            </h2>
            <p className="mt-2 text-sm text-muted">
              Signing out returns you to the sign-in page. Your notices and work stay saved in this browser.
            </p>
            <button
              type="button"
              onClick={signOut}
              className="mt-4 rounded-md border border-line px-4 py-2 text-sm text-ink hover:border-brand/60"
            >
              Sign out
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
