import { DomainEvent } from '../../../../shared/domain';

export interface StockReleasedEvent extends DomainEvent {
  eventName: 'StockReleased';
  orderId: string;
  productId: string;
  quantity: number;
}
