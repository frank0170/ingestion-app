import { InventoryItem } from './inventory-item.entity';

export interface InventoryRepository {
  findByProductId(productId: string): Promise<InventoryItem | null>;
  findByOrderId(productId: string): Promise<InventoryItem[]>;
  save(item: InventoryItem): Promise<void>;
  update(item: InventoryItem): Promise<void>;
}

export const INVENTORY_REPOSITORY = Symbol('INVENTORY_REPOSITORY');
