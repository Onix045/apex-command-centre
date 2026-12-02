// App-wide constants. Change values here instead of hard-coding them in components.

// Fired on the window whenever notifications change, so the sidebar and header counts stay current.
export const NOTIFICATIONS_CHANGED_EVENT = 'apax-cc:notifications-changed';

// Teams that can receive a team notification.
export const TEAMS = ['Apex Shop', 'Apex Rail', 'Apex OTR', 'Apex AI'] as const;

export const APP_NAME = 'Apex Command Centre';

// Prefix for every localStorage key this app writes, so keys never collide with other apps on the same origin.
export const STORAGE_PREFIX = 'apax-cc';

export const ROUTES = {
  dashboard: '/',
  shop: '/shop',
  shopOrder: '/shop/:orderId',
  rail: '/rail',
  otr: '/otr',
  otrIncident: '/otr/:incidentId',
  ai: '/ai',
  notifications: '/notifications',
  profile: '/profile',
  signIn: '/sign-in',
  signUp: '/sign-up',
} as const;

// Builds the URL for one incident, e.g. incidentPath('INC-1001') -> '/otr/INC-1001'.
export const incidentPath = (incidentId: string) => `${ROUTES.otr}/${incidentId}`;

// Builds the URL for one work order, e.g. shopOrderPath('WO-2001') -> '/shop/WO-2001'.
export const shopOrderPath = (orderId: string) => `${ROUTES.shop}/${orderId}`;
