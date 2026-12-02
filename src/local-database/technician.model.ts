// Apex Shop technician. Records live in technician.model.json.
import technicianRecords from './technician.model.json';

export type TechnicianSkill = 'Heavy repair' | 'Reefer' | 'Electrical';

export interface Technician {
  id: string;
  name: string;
  skill: TechnicianSkill;
}

export const technicianSeed = technicianRecords as Technician[];
