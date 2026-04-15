import { DomainEvent } from '../../../../shared/domain';

export interface OrderCreatedEvent extends DomainEvent {
  eventName: 'OrderCreated';
  customerId: string;
  totalAmount: number;
}
