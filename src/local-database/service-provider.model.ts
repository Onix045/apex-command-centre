// Roadside service provider that Apex OTR dispatches to. Records live in service-provider.model.json.
import providerRecords from './service-provider.model.json';

export interface ServiceProvider {
  id: string;
  name: string;
  region: string;
  services: string[];
}

export const providerSeed = providerRecords as ServiceProvider[];
