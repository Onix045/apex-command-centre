// Apex Rail reefer unit. Records live in rail-unit.model.json.
import railUnitRecords from './rail-unit.model.json';

export type RailUnitStatus = 'ok' | 'alert' | 'critical';

export interface RailUnit {
  id: string;
  location: string;
  temperatureC: number;
  setpointC: number;
  fuelPercent: number;
  batteryPercent: number;
  status: RailUnitStatus;
  note: string;
}

export const railUnitSeed = railUnitRecords as RailUnit[];
