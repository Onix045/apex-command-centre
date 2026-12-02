// Team and company notifications. Records live in notification.model.json.
import notificationRecords from './notification.model.json';

// company: everyone sees it. team: members of one team see it. direct: a message to one person.
export type NotificationAudience = 'company' | 'team' | 'direct';

export interface Notification {
  id: string;
  sender: string;
  senderRole: string;
  audience: NotificationAudience;
  team: string | null;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export const notificationSeed = notificationRecords as Notification[];
