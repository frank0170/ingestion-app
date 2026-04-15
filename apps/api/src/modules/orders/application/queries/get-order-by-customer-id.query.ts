export interface GetOrderByCustomerIdQuery {
  customerId: string;
}

export interface GetOrderByCustomerIdResult {
  orderId: string;
  status: string;
  totalAmount: number;
  currency: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
}
