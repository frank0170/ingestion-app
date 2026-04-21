import { DomainEvent } from '../../../../shared/domain';

export interface StockReservedEvent extends DomainEvent {
  eventName: 'StockReserved';
  orderId: string;
  productId: string;
  quantity: number;
}
