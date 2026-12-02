// Operational follow-up raised from Rail, OTR or Shop. Records live in follow-up.model.json.
import followUpRecords from './follow-up.model.json';

export type FollowUpSource = 'rail' | 'otr' | 'shop';
export type FollowUpStatus = 'open' | 'done';

export interface FollowUp {
  id: string;
  source: FollowUpSource;
  refId: string;
  note: string;
  status: FollowUpStatus;
  createdAt: string;
  // The user responsible for the follow-up. Null means nobody has been assigned yet.
  owner: string | null;
  dueAt: string;
  // True when a rule raised it, such as a critical rail unit, rather than a person.
  auto: boolean;
}

export const followUpSeed = followUpRecords as FollowUp[];
