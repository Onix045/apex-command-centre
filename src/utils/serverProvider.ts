// Stand-in for a backend. The frontend calls these functions instead of importing local-database directly,
// so when a real API exists only this file changes: swap the bodies for fetch() calls and keep the signatures.
// All data is simulated. Changes are kept in localStorage so a refresh does not reset the demo.
// Every change checks the signed-in user's permissions here, the way a real server would.

import {
  users as seedUsers,
  incidentSeed,
  workOrderSeed,
  railUnitSeed,
  technicianSeed,
  inventoryPartSeed,
  providerSeed,
  followUpSeed,
  notificationSeed,
} from '../local-database';
import type {
  User,
  Incident,
  IncidentStatus,
  WorkOrder,
  WorkOrderStatus,
  RailUnit,
  Invoice,
  EstimateLine,
  Technician,
  InventoryPart,
  ServiceProvider,
  FollowUp,
  FollowUpSource,
  Notification,
  NotificationAudience,
} from '../local-database';
import { NOTIFICATIONS_CHANGED_EVENT, TEAMS } from '../config';
import { PERMISSION_LABEL, can } from '../config/permissions';
import type { Permission } from '../config/permissions';
import { readStorage, writeStorage } from './storage';

// Simulated network latency so loading states behave like they will with a real server. Set to 0 to disable.
const LATENCY_MS = 300;

const wait = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));

// Return copies so callers cannot mutate the virtual database by accident.
const copyUser = (user: User): User => ({ ...user });
const copyIncident = (incident: Incident): Incident => structuredClone(incident);
const copyWorkOrder = (order: WorkOrder): WorkOrder => structuredClone(order);

// Next id such as 'INC-1005' from the highest existing number.
function nextId(prefix: string, existing: { id: string }[]): string {
  const highest = existing.reduce((max, item) => Math.max(max, Number(item.id.split('-')[1])), 0);
  return `${prefix}-${highest + 1}`;
}

// Rounds money to cents so totals do not show floating-point noise.
const money = (value: number) => Math.round(value * 100) / 100;

const HOUR_MS = 60 * 60 * 1000;
const LOW_BATTERY = 40;

// ---------- Accounts and sessions ----------

// An account links a user to a hash of their password. The password itself is never stored.
// The hash runs in the browser, so this is a demo of the flow, not a secure store.
interface Account {
  userId: string;
  passwordHash: string;
}

let userTable: User[] = readStorage<User[]>('users', seedUsers);
let accounts: Account[] = readStorage<Account[]>('accounts', []);

const saveUsers = () => writeStorage('users', userTable);
const saveAccounts = () => writeStorage('accounts', accounts);

const normalizeEmail = (email: string) => email.trim().toLowerCase();

async function hashPassword(password: string): Promise<string> {
  // crypto.subtle only exists on HTTPS and localhost, so say so instead of failing with a vague error.
  if (!globalThis.crypto?.subtle) throw new Error('Sign-in needs HTTPS or localhost in this browser.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// The signed-in user, read from the session the same way a server reads a cookie. Null when signed out.
function sessionUser(): User | null {
  const session = readStorage<User | null>('user', null);
  if (!session) return null;
  return userTable.find((u) => u.id === session.id) ?? null;
}

function requireUser(): User {
  const actor = sessionUser();
  if (!actor) throw new Error('Sign in first.');
  return actor;
}

function assertCan(actor: User, permission: Permission): void {
  if (!can(actor.role, permission)) {
    throw new Error(`Your role (${actor.role}) cannot ${PERMISSION_LABEL[permission]}.`);
  }
}

function requirePermission(permission: Permission): User {
  const actor = requireUser();
  assertCan(actor, permission);
  return actor;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  title: string;
  team: string | null;
}

export interface SignInInput {
  email: string;
  password: string;
}

// One message for every mismatch, so the page never says which of the two was wrong.
const SIGN_IN_MISMATCH = 'Email or password does not match.';

// ---------- Users ----------

export async function listUsers(): Promise<User[]> {
  return wait(userTable.map(copyUser));
}

export async function getUserById(id: string): Promise<User> {
  const found = userTable.find((u) => u.id === id);
  if (!found) throw new Error(`User not found: ${id}`);
  return wait(copyUser(found));
}

// Fields a user may change on their own profile.
const SELF_EDITABLE: (keyof User)[] = ['name', 'title', 'phone', 'department', 'location', 'timezone', 'preferences'];

export async function updateUser(id: string, patch: Partial<Omit<User, 'id'>>): Promise<User> {
  const actor = requireUser();
  if (actor.id !== id) throw new Error('You can only change your own profile.');
  const allowed: Partial<User> = {};
  for (const key of SELF_EDITABLE) {
    if (key in patch) (allowed as Record<string, unknown>)[key] = patch[key];
  }
  userTable = userTable.map((u) => (u.id === id ? { ...u, ...allowed } : u));
  saveUsers();
  return wait(copyUser(userTable.find((u) => u.id === id) as User));
}

export async function signUp(input: SignUpInput): Promise<User> {
  const email = normalizeEmail(input.email);
  const exists = [...seedUsers, ...userTable].some((u) => u.email.toLowerCase() === email);
  if (exists) {
    throw new Error('An account with this email already exists.');
  }
  if (input.team && !TEAMS.includes(input.team as (typeof TEAMS)[number])) throw new Error('Choose a valid team.');
  const passwordHash = await hashPassword(input.password);
  const user: User = {
    id: `user-${Date.now()}`,
    name: input.name.trim(),
    email,
    role: 'Staff',
    title: input.title.trim() || 'Engineer',
    team: input.team,
    technicianId: null,
  };
  userTable = [...userTable, user];
  accounts = [...accounts, { userId: user.id, passwordHash }];
  saveUsers();
  saveAccounts();
  return wait(copyUser(user));
}

// Signing in matches the email and password against the same user. Only accounts created with sign-up have a password.
export async function signIn(input: SignInInput): Promise<User> {
  const email = normalizeEmail(input.email);
  const sample = seedUsers.find((u) => u.email.toLowerCase() === email);
  const appUser = userTable.find((u) => u.email.toLowerCase() === email);
  const user = sample ?? appUser;
  const account = user ? accounts.find((a) => a.userId === user.id) : undefined;
  if (!user || !account) throw new Error(SIGN_IN_MISMATCH);
  if (account.passwordHash !== (await hashPassword(input.password))) throw new Error(SIGN_IN_MISMATCH);

  // A sample user is kept in the app's table too, so session lookups and profile changes find them.
  if (sample && !userTable.some((u) => u.id === sample.id)) {
    userTable = [...userTable, { ...sample }];
    saveUsers();
  }
  return wait(copyUser(user));
}

// Changes the password after checking the current one. Only accounts created with sign-up have a password.
export async function changePassword(userId: string, currentPassword: string, nextPassword: string): Promise<void> {
  const account = accounts.find((a) => a.userId === userId);
  if (!account) throw new Error('Only accounts created with sign-up can change their password.');
  if (account.passwordHash !== (await hashPassword(currentPassword))) throw new Error('Current password is incorrect.');
  if (nextPassword.length < 8) throw new Error('Use at least 8 characters for the new password.');
  const nextHash = await hashPassword(nextPassword);
  accounts = accounts.map((a) => (a.userId === userId ? { ...a, passwordHash: nextHash } : a));
  saveAccounts();
  return wait(undefined);
}

// ---------- Live tables ----------

let incidents: Incident[] = readStorage<Incident[]>('incidents', incidentSeed);
let workOrders: WorkOrder[] = readStorage<WorkOrder[]>('workOrders', workOrderSeed);
let parts: InventoryPart[] = readStorage<InventoryPart[]>('parts', inventoryPartSeed);
let followUps: FollowUp[] = readStorage<FollowUp[]>('followUps', followUpSeed);

const saveIncidents = () => writeStorage('incidents', incidents);
const saveWorkOrders = () => writeStorage('workOrders', workOrders);
const saveParts = () => writeStorage('parts', parts);
const saveFollowUps = () => writeStorage('followUps', followUps);

function findIncident(id: string): Incident {
  const found = incidents.find((i) => i.id === id);
  if (!found) throw new Error(`Incident not found: ${id}`);
  return found;
}

function findWorkOrder(id: string): WorkOrder {
  const found = workOrders.find((o) => o.id === id);
  if (!found) throw new Error(`Work order not found: ${id}`);
  return found;
}

function findPart(id: string): InventoryPart {
  const found = parts.find((p) => p.id === id);
  if (!found) throw new Error(`Part not found: ${id}`);
  return found;
}

function patchWorkOrder(id: string, patch: Partial<WorkOrder>): WorkOrder {
  workOrders = workOrders.map((o) => (o.id === id ? { ...o, ...patch } : o));
  saveWorkOrders();
  return findWorkOrder(id);
}

// ---------- Apex OTR: incidents ----------

export async function listIncidents(): Promise<Incident[]> {
  return wait(incidents.map(copyIncident));
}

export async function getIncident(id: string): Promise<Incident> {
  return wait(copyIncident(findIncident(id)));
}

export interface NewIncidentInput {
  unitNumber: string;
  location: string;
  driverName: string;
  description: string;
  priority: Incident['priority'];
}

export async function createIncident(input: NewIncidentInput): Promise<Incident> {
  requirePermission('incident.create');
  const now = new Date().toISOString();
  const incident: Incident = {
    ...input,
    id: nextId('INC', incidents),
    status: 'open',
    workOrderId: null,
    providerId: null,
    dispatch: null,
    createdAt: now,
    updates: [{ at: now, message: 'Incident created', to: null }],
  };
  incidents = [incident, ...incidents];
  saveIncidents();
  return wait(copyIncident(incident));
}

export async function updateIncidentStatus(id: string, status: IncidentStatus): Promise<Incident> {
  requirePermission('incident.status');
  const now = new Date().toISOString();
  findIncident(id);
  incidents = incidents.map((i) =>
    i.id === id
      ? { ...i, status, updates: [...i.updates, { at: now, message: `Status changed to ${status}`, to: null }] }
      : i,
  );
  saveIncidents();
  return wait(copyIncident(findIncident(id)));
}

export async function listProviders(): Promise<ServiceProvider[]> {
  return wait(providerSeed.map((p) => ({ ...p, services: [...p.services] })));
}

// Sends an incident to a roadside provider. The incident waits for the provider's reply.
export async function dispatchIncident(incidentId: string, providerId: string): Promise<Incident> {
  requirePermission('incident.dispatch');
  const incident = findIncident(incidentId);
  const provider = providerSeed.find((p) => p.id === providerId);
  if (!provider) throw new Error('Choose a service provider.');
  if (incident.status === 'resolved') throw new Error('A resolved incident cannot be dispatched.');
  const now = new Date().toISOString();
  incidents = incidents.map((i) =>
    i.id === incidentId
      ? {
          ...i,
          providerId,
          status: 'dispatched',
          dispatch: { providerId, status: 'pending', etaMinutes: null, respondedAt: null },
          updates: [...i.updates, { at: now, message: `Dispatched to ${provider.name}, awaiting reply`, to: provider.name }],
        }
      : i,
  );
  saveIncidents();
  return wait(copyIncident(findIncident(incidentId)));
}

// Records the provider's reply. Accepting needs an ETA; declining sends the incident back to open for re-dispatch.
export async function recordProviderResponse(
  incidentId: string,
  accepted: boolean,
  etaMinutes: number | null,
): Promise<Incident> {
  requirePermission('incident.dispatch');
  const incident = findIncident(incidentId);
  if (!incident.dispatch || incident.dispatch.status !== 'pending') {
    throw new Error('This incident is not waiting for a provider reply.');
  }
  if (accepted && (etaMinutes === null || !Number.isInteger(etaMinutes) || etaMinutes < 1)) {
    throw new Error('Enter the ETA in whole minutes.');
  }
  const provider = providerSeed.find((p) => p.id === incident.dispatch?.providerId);
  const now = new Date().toISOString();
  const message = accepted
    ? `${provider?.name ?? 'Provider'} accepted, ETA ${etaMinutes} min`
    : `${provider?.name ?? 'Provider'} declined the dispatch`;
  incidents = incidents.map((i) =>
    i.id === incidentId
      ? {
          ...i,
          status: accepted ? 'in-progress' : 'open',
          dispatch: {
            providerId: incident.dispatch?.providerId ?? '',
            status: accepted ? 'accepted' : 'declined',
            etaMinutes: accepted ? etaMinutes : null,
            respondedAt: now,
          },
          updates: [...i.updates, { at: now, message, to: provider?.name ?? null }],
        }
      : i,
  );
  saveIncidents();
  return wait(copyIncident(findIncident(incidentId)));
}

// Adds a note to the incident timeline, addressed to a driver or provider, or to nobody (internal).
export async function addIncidentNote(incidentId: string, message: string, to: string | null): Promise<Incident> {
  requirePermission('incident.note');
  const text = message.trim();
  if (!text) throw new Error('Write a note first.');
  findIncident(incidentId);
  const now = new Date().toISOString();
  incidents = incidents.map((i) =>
    i.id === incidentId ? { ...i, updates: [...i.updates, { at: now, message: text, to }] } : i,
  );
  saveIncidents();
  return wait(copyIncident(findIncident(incidentId)));
}

// ---------- Apex Shop: work orders ----------

export async function listWorkOrders(): Promise<WorkOrder[]> {
  return wait(workOrders.map(copyWorkOrder));
}

export async function getWorkOrder(id: string): Promise<WorkOrder> {
  return wait(copyWorkOrder(findWorkOrder(id)));
}

export async function listTechnicians(): Promise<Technician[]> {
  return wait(technicianSeed.map((t) => ({ ...t })));
}

export async function listParts(): Promise<InventoryPart[]> {
  return wait(parts.map((p) => ({ ...p })));
}

// Creates a Shop work order from an OTR incident and links the two records both ways.
export async function convertIncidentToWorkOrder(incidentId: string): Promise<WorkOrder> {
  requirePermission('incident.convert');
  const now = new Date().toISOString();
  const incident = findIncident(incidentId);
  if (incident.workOrderId) throw new Error(`Incident already linked to ${incident.workOrderId}`);

  const order: WorkOrder = {
    id: nextId('WO', workOrders),
    unitNumber: incident.unitNumber,
    source: 'OTR',
    incidentId,
    description: incident.description,
    technician: 'Unassigned',
    technicianId: null,
    scheduledAt: null,
    estimate: null,
    partsUsed: [],
    invoice: null,
    status: 'queued',
    createdAt: now,
  };
  workOrders = [order, ...workOrders];
  incidents = incidents.map((i) =>
    i.id === incidentId
      ? {
          ...i,
          workOrderId: order.id,
          updates: [...i.updates, { at: now, message: `Converted to work order ${order.id}`, to: null }],
        }
      : i,
  );
  saveWorkOrders();
  saveIncidents();
  return wait(copyWorkOrder(order));
}

// Moves a work order between the working statuses. Invoicing goes through issueInvoice, not this function.
export async function updateWorkOrderStatus(id: string, status: WorkOrderStatus): Promise<WorkOrder> {
  requirePermission('shop.edit');
  const order = findWorkOrder(id);
  if (status === 'invoiced') throw new Error('Use Issue invoice to invoice a work order.');
  if (status === 'in-progress' && !order.technicianId) throw new Error('Assign a technician before starting work.');
  return wait(copyWorkOrder(patchWorkOrder(id, { status })));
}

// Assigns a technician and a time slot. Scheduling is what lets a technician start the job.
export async function assignTechnician(
  orderId: string,
  technicianId: string,
  scheduledAt: string | null,
): Promise<WorkOrder> {
  requirePermission('shop.edit');
  const technician = technicianSeed.find((t) => t.id === technicianId);
  if (!technician) throw new Error('Choose a technician.');
  findWorkOrder(orderId);
  return wait(copyWorkOrder(patchWorkOrder(orderId, { technicianId, technician: technician.name, scheduledAt })));
}

// Saves the estimate as line items. Approving it is a separate permission.
export async function setEstimate(orderId: string, lines: EstimateLine[], approved: boolean): Promise<WorkOrder> {
  requirePermission('shop.edit');
  if (approved) requirePermission('shop.estimate.approve');
  const order = findWorkOrder(orderId);
  if (order.status === 'invoiced') throw new Error('An invoiced work order cannot change its estimate.');
  for (const line of lines) {
    if (!line.description.trim()) throw new Error('Every estimate line needs a description.');
    if (!Number.isInteger(line.quantity) || line.quantity < 1) throw new Error('Quantities must be whole numbers of 1 or more.');
    if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) throw new Error('Prices must be 0 or more.');
  }
  const cleaned = lines.map((l) => ({ description: l.description.trim(), quantity: l.quantity, unitPrice: money(l.unitPrice) }));
  const amount = money(cleaned.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0));
  return wait(copyWorkOrder(patchWorkOrder(orderId, { estimate: { amount, approved, lines: cleaned } })));
}

// Adds parts to a work order and takes them out of stock.
export async function addPartToWorkOrder(orderId: string, partId: string, quantity: number): Promise<WorkOrder> {
  requirePermission('shop.parts');
  const order = findWorkOrder(orderId);
  if (order.status === 'invoiced') throw new Error('An invoiced work order cannot take more parts.');
  const part = findPart(partId);
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Quantity must be a whole number of at least 1.');
  if (part.stock < quantity) throw new Error(`Only ${part.stock} of ${part.name} in stock.`);

  parts = parts.map((p) => (p.id === partId ? { ...p, stock: p.stock - quantity } : p));
  saveParts();

  const used = order.partsUsed ?? [];
  const partsUsed = used.some((u) => u.partId === partId)
    ? used.map((u) => (u.partId === partId ? { ...u, quantity: u.quantity + quantity } : u))
    : [...used, { partId, quantity }];
  return wait(copyWorkOrder(patchWorkOrder(orderId, { partsUsed })));
}

// Adds stock back to a part, for example after a delivery.
export async function restockPart(partId: string, quantity: number): Promise<InventoryPart> {
  requirePermission('parts.restock');
  findPart(partId);
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Quantity must be a whole number of at least 1.');
  parts = parts.map((p) => (p.id === partId ? { ...p, stock: p.stock + quantity } : p));
  saveParts();
  return wait({ ...findPart(partId) });
}

// Invoices a finished work order: estimate plus parts at their unit prices.
export async function issueInvoice(orderId: string): Promise<WorkOrder> {
  requirePermission('shop.invoice');
  const order = findWorkOrder(orderId);
  if (order.status !== 'ready-to-invoice') throw new Error('Mark the work order ready to invoice first.');
  if (!order.estimate?.approved) throw new Error('Approve the estimate before invoicing.');

  const partsTotal = (order.partsUsed ?? []).reduce(
    (sum, used) => sum + used.quantity * findPart(used.partId).unitPrice,
    0,
  );
  const invoice: Invoice = {
    number: `INV-${5000 + workOrders.filter((o) => o.invoice).length + 1}`,
    amount: money((order.estimate?.amount ?? 0) + partsTotal),
    issuedAt: new Date().toISOString(),
  };
  return wait(copyWorkOrder(patchWorkOrder(orderId, { invoice, status: 'invoiced' })));
}

// ---------- Apex Rail: reefer units and follow-ups ----------

// Rules that run whenever rail units are read:
// - a unit with an alert, critical status or low battery gets a follow-up, unless one is already open;
// - a unit that is back in range has its automatic follow-ups closed.
function applyRailRules(): void {
  const now = Date.now();
  let changed = false;
  for (const unit of railUnitSeed) {
    const reasons: string[] = [];
    if (unit.status === 'critical') reasons.push(`Critical: ${unit.note || 'needs immediate attention'}`);
    else if (unit.status === 'alert') reasons.push(`Alert: ${unit.note || 'needs attention'}`);
    if (unit.batteryPercent < LOW_BATTERY) reasons.push(`Battery at ${unit.batteryPercent}%`);

    const open = followUps.filter((f) => f.source === 'rail' && f.refId === unit.id && f.status === 'open');
    if (reasons.length > 0 && open.length === 0) {
      const hours = unit.status === 'critical' ? 24 : 72;
      const item: FollowUp = {
        id: nextId('FU', followUps),
        source: 'rail',
        refId: unit.id,
        note: reasons.join('; '),
        status: 'open',
        createdAt: new Date(now).toISOString(),
        owner: null,
        dueAt: new Date(now + hours * HOUR_MS).toISOString(),
        auto: true,
      };
      followUps = [item, ...followUps];
      changed = true;
    } else if (reasons.length === 0) {
      const autoOpen = open.filter((f) => f.auto);
      if (autoOpen.length > 0) {
        followUps = followUps.map((f) => (autoOpen.some((a) => a.id === f.id) ? { ...f, status: 'done' } : f));
        changed = true;
      }
    }
  }
  if (changed) saveFollowUps();
}

export async function listRailUnits(): Promise<RailUnit[]> {
  applyRailRules();
  return wait(railUnitSeed.map((unit) => ({ ...unit })));
}

export async function listFollowUps(): Promise<FollowUp[]> {
  return wait(followUps.map((f) => ({ ...f })));
}

export interface NewFollowUpInput {
  source: FollowUpSource;
  refId: string;
  note: string;
  owner: string | null;
  dueAt: string;
}

export async function createFollowUp(input: NewFollowUpInput): Promise<FollowUp> {
  const actor = requirePermission('rail.followup');
  const note = input.note.trim();
  if (!note) throw new Error('Describe the follow-up first.');
  const owner = input.owner ?? actor.id;
  if (owner !== actor.id) assertCan(actor, 'followup.assign');
  const item: FollowUp = {
    id: nextId('FU', followUps),
    source: input.source,
    refId: input.refId,
    note,
    status: 'open',
    createdAt: new Date().toISOString(),
    owner,
    dueAt: input.dueAt || new Date(Date.now() + 72 * HOUR_MS).toISOString(),
    auto: false,
  };
  followUps = [item, ...followUps];
  saveFollowUps();
  return wait({ ...item });
}

// Gives a follow-up to a user, or to nobody.
export async function assignFollowUp(id: string, owner: string | null): Promise<FollowUp> {
  requirePermission('followup.assign');
  if (!followUps.some((f) => f.id === id)) throw new Error(`Follow-up not found: ${id}`);
  followUps = followUps.map((f) => (f.id === id ? { ...f, owner } : f));
  saveFollowUps();
  return wait({ ...(followUps.find((f) => f.id === id) as FollowUp) });
}

export async function completeFollowUp(id: string): Promise<FollowUp> {
  requirePermission('rail.followup');
  const found = followUps.find((f) => f.id === id);
  if (!found) throw new Error(`Follow-up not found: ${id}`);
  followUps = followUps.map((f) => (f.id === id ? { ...f, status: 'done' } : f));
  saveFollowUps();
  return wait({ ...(followUps.find((f) => f.id === id) as FollowUp) });
}

// ---------- Notifications ----------

let notifications: Notification[] = readStorage<Notification[]>('notifications', notificationSeed);

// Saving also announces the change, so unread counts in the sidebar and header refresh.
const saveNotifications = () => {
  writeStorage('notifications', notifications);
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
};

// A company notice is for everyone. A team notice is for that team, and the sender always sees what they sent.
const canSeeNotice = (actor: User, n: Notification) =>
  n.audience === 'company' || (n.audience === 'team' && n.team === actor.team) || n.sender === actor.name;

// The notices this user may see.
export async function listNotifications(): Promise<Notification[]> {
  const actor = requireUser();
  return wait(notifications.filter((n) => canSeeNotice(actor, n)).map((n) => ({ ...n })));
}

export interface NewNotificationInput {
  audience: NotificationAudience;
  team: string | null;
  title: string;
  body: string;
}

// Sends a notice from the signed-in user to one team.
export async function sendNotification(input: NewNotificationInput): Promise<Notification> {
  const actor = requirePermission('notice.team.own');
  const title = input.title.trim();
  const body = input.body.trim();
  if (!title) throw new Error('Add a title.');
  if (!body) throw new Error('Write the message.');
  if (input.audience !== 'team') throw new Error('Choose a team to send to.');
  if (!input.team || !TEAMS.includes(input.team as (typeof TEAMS)[number])) throw new Error('Choose a valid team.');

  const item: Notification = {
    id: nextId('N', notifications),
    sender: actor.name,
    senderRole: actor.title,
    audience: 'team',
    team: input.team,
    title,
    body,
    createdAt: new Date().toISOString(),
    read: true,
  };
  notifications = [item, ...notifications];
  saveNotifications();
  return wait({ ...item });
}

export async function markNotificationRead(id: string): Promise<void> {
  notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  saveNotifications();
  return wait(undefined);
}

export async function markAllNotificationsRead(): Promise<void> {
  notifications = notifications.map((n) => ({ ...n, read: true }));
  saveNotifications();
  return wait(undefined);
}
