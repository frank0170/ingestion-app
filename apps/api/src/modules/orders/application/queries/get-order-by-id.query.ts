export interface GetOrderByIdQuery {
  orderId: string;
}

export interface GetOrderByIdResult {
  orderId: string;
  customerId: string;
  status: string;
  totalAmount: number;
  currency: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
}
