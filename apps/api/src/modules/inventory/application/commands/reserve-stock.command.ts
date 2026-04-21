export interface ReserveStockItem {
  productId: string;
  quantity: number;
}

export interface ReserveStockCommand {
  orderId: string;
  items: ReserveStockItem[];
}
