import { DomainException } from 'apps/api/src/shared/exceptions';
import { AggregateRoot } from '../../../shared/domain';
import { OrderCreatedEvent } from './events/order-created.event';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface OrderProps {
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  createdAt: Date;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export class Order extends AggregateRoot<OrderProps> {
  get customerId(): string {
    return this.props.customerId;
  }

  get items(): OrderItem[] {
    return this.props.items;
  }

  get status(): OrderStatus {
    return this.props.status;
  }

  get totalAmount(): number {
    return this.props.totalAmount;
  }

  get currency(): string {
    return this.props.currency;
  }

  static create(props: Omit<OrderProps, 'status' | 'createdAt'>): Order {
    const order = new Order({
      ...props,
      status: 'PENDING',
      createdAt: new Date(),
    });

    const event: OrderCreatedEvent = {
      aggregateId: order.id,
      eventName: 'OrderCreated',
      occurredAt: new Date(),
      customerId: props.customerId,
      totalAmount: props.totalAmount,
      items: props.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    };

    order.addDomainEvent(event);

    return order;
  }

  confirm(): void {
    if (this.props.status !== 'PENDING') {
      throw new DomainException(
        `Cannot confirm order in status: ${this.props.status}`,
      );
    }
    this.props.status = 'CONFIRMED';
  }

  cancel(): void {
    if (this.props.status === 'CANCELLED') {
      throw new DomainException('Order is already cancelled');
    }
    this.props.status = 'CANCELLED';

    this.addDomainEvent({
      aggregateId: this.id,
      eventName: 'OrderCancelled',
      occurredAt: new Date(),
    });
  }
}
