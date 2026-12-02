// What a user may do. The service layer checks these on every change, and the screens use them to show or hide controls.
import type { AccessRole } from '../local-database';

export type Permission =
  | 'incident.create'
  | 'incident.dispatch'
  | 'incident.note'
  | 'incident.status'
  | 'incident.convert'
  | 'shop.edit'
  | 'shop.estimate.approve'
  | 'shop.parts'
  | 'shop.invoice'
  | 'parts.restock'
  | 'rail.followup'
  | 'followup.assign'
  | 'notice.team.own';

// Every user is Staff: they run incidents, Shop jobs, parts, rail follow-ups and team notices.
const STAFF_PERMISSIONS: Permission[] = [
  'incident.create',
  'incident.dispatch',
  'incident.note',
  'incident.status',
  'incident.convert',
  'shop.edit',
  'shop.estimate.approve',
  'shop.parts',
  'shop.invoice',
  'parts.restock',
  'rail.followup',
  'followup.assign',
  'notice.team.own',
];

export const ROLE_PERMISSIONS: Record<AccessRole, Permission[]> = {
  Staff: STAFF_PERMISSIONS,
};

export const can = (role: AccessRole, permission: Permission): boolean =>
  ROLE_PERMISSIONS[role]?.includes(permission) ?? false;

// Plain-language responsibilities, shown on the profile page.
export const RESPONSIBILITIES: string[] = [
  'Log and dispatch breakdown incidents, and record provider replies.',
  'Keep incident communication up to date with drivers and providers.',
  'Draft and approve estimates, schedule technicians, add parts, and move Shop jobs through to invoice.',
  'Monitor reefer units, and work the rail follow-ups assigned to you.',
  'Restock parts when stock runs low.',
  'Send notices to teams.',
];

// Short description of each permission, used in error messages.
export const PERMISSION_LABEL: Record<Permission, string> = {
  'incident.create': 'log a breakdown incident',
  'incident.dispatch': 'dispatch a provider or record a provider reply',
  'incident.note': 'add an incident note',
  'incident.status': 'change an incident status',
  'incident.convert': 'convert an incident to a Shop work order',
  'shop.edit': 'change a Shop job',
  'shop.estimate.approve': 'approve an estimate',
  'shop.parts': 'add parts to a job',
  'shop.invoice': 'issue an invoice',
  'parts.restock': 'restock parts',
  'rail.followup': 'create or complete a rail follow-up',
  'followup.assign': 'assign a follow-up to an owner',
  'notice.team.own': 'send a notice to a team',
};
