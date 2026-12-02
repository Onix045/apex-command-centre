// Apex Shop parts stock. Records live in inventory-part.model.json.
import partRecords from './inventory-part.model.json';

export interface InventoryPart {
  id: string;
  name: string;
  sku: string;
  stock: number;
  unitPrice: number;
  reorderLevel: number;
}

export const inventoryPartSeed = partRecords as InventoryPart[];
