import { DomainEvent } from '../../../../shared/domain';
export interface OrderCreatedEventItem {
  productId: string;
  quantity: number;
}
export interface OrderCreatedEvent extends DomainEvent {
  eventName: 'OrderCreated';
  customerId: string;
  totalAmount: number;
  items: OrderCreatedEventItem[];
}
