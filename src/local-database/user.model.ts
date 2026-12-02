// Mirrors the backend user model. The records live in user.model.json; this file holds the schema and typed tables.
import userRecords from './user.model.json';

// Every user is Staff for now. Job titles (Engineer, PM, QA tester...) are separate text in `title`.
export type AccessRole = 'Staff';

export type NotificationDigest = 'instant' | 'daily';

export interface UserPreferences {
  companyNotices: boolean;
  teamNotices: boolean;
  directMessages: boolean;
  digest: NotificationDigest;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: AccessRole;
  title: string;
  team: string | null;
  technicianId: string | null;
  department?: string;
  phone?: string;
  location?: string;
  timezone?: string;
  joinedAt?: string;
  preferences?: UserPreferences;
}

export const users: User[] = userRecords as User[];
