import { DomainEvent } from '../../../../shared/domain';

export interface StockConfimredEvent extends DomainEvent {
  eventName: 'StockConfirmed';
  orderId: string;
  productId: string;
  quantity: number;
}
