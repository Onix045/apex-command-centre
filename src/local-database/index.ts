// Virtual database: there is no backend yet, so the app reads and writes these in-memory records.
// Each model lives in its own file, with its seed data in a matching <name>.model.json.
// Add new models here as one export line each.

export * from './user.model';
export * from './incident.model';
export * from './work-order.model';
export * from './rail-unit.model';
export * from './technician.model';
export * from './inventory-part.model';
export * from './service-provider.model';
export * from './follow-up.model';
export * from './notification.model';
