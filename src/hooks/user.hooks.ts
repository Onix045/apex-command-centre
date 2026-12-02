import { useGlobalState } from '../context';
import { can as roleCan } from '../config/permissions';
import type { Permission } from '../config/permissions';
import type { User } from '../local-database';

// Signed-in user from global state. Signing in stores the user; signing out clears it.
// The session is kept in localStorage, so a refresh keeps the user signed in.
export function useUser() {
  const { state, setState } = useGlobalState();

  const signIn = (next: User) => setState('user', next);
  const signOut = () => setState('user', null);
  // Replaces the stored user after a profile or access change, so the header shows the new details at once.
  const refresh = (next: User) => setState('user', next);
  // Whether the signed-in user may do something. Screens use this to show or hide controls; the service still checks.
  const can = (permission: Permission) => (state.user ? roleCan(state.user.role, permission) : false);

  return { user: state.user, signIn, signOut, refresh, can };
}
