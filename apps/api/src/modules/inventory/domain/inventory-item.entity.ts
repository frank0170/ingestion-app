import { AggregateRoot } from 'apps/api/src/shared/domain';
import { DomainException } from 'apps/api/src/shared/exceptions';
import { StockReservedEvent } from './events/stock-reserved.event';
import { StockReleasedEvent } from './events/stock-released.event';
import { StockConfimredEvent } from './events/stock-confirmed.event';

export interface StockReservation {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  status: ReservationStatus;
}

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'RELEASED';

export interface InventoryItemProps {
  productId: string;
  availableQuantity: number;
  reservedQuantity: number;
  reservations: StockReservation[];
  version: number;
}

export class InventoryItem extends AggregateRoot<InventoryItemProps> {
  get productId(): string {
    return this.props.productId;
  }

  get availableQuantity(): number {
    return this.props.availableQuantity;
  }

  get reservedQuantity(): number {
    return this.props.reservedQuantity;
  }

  get reservations(): StockReservation[] {
    return this.props.reservations;
  }
  get version(): number {
    return this.props.version;
  }

  static create(
    props: Omit<
      InventoryItemProps,
      'reservedQuantity' | 'reservations' | 'version'
    >,
  ): InventoryItem {
    return new InventoryItem({
      ...props,
      reservedQuantity: 0,
      reservations: [],
      version: 0,
    });
  }

  reserve(orderId: string, quantity: number): StockReservation {
    if (this.props.availableQuantity < quantity) {
      throw new DomainException(
        `Insufficient stock for product ${this.props.productId}. Available: ${this.props.availableQuantity}`,
      );
    }

    const reservation: StockReservation = {
      id: crypto.randomUUID(),
      orderId,
      productId: this.props.productId,
      quantity,
      status: 'PENDING',
    };

    this.props.availableQuantity -= quantity;
    this.props.reservedQuantity += quantity;
    this.props.reservations.push(reservation);

    const event: StockReservedEvent = {
      aggregateId: this.id,
      eventName: 'StockReserved',
      occurredAt: new Date(),
      orderId,
      productId: this.props.productId,
      quantity,
    };

    this.addDomainEvent(event);

    return reservation;
  }

  release(orderId: string): void {
    const reservation = this.props.reservations.find(
      (r) => r.orderId === orderId && r.status === 'PENDING',
    );

    if (!reservation) {
      throw new DomainException(
        `No pending reservation found for order ${orderId}`,
      );
    }

    reservation.status = 'RELEASED';

    this.props.availableQuantity += reservation.quantity;
    this.props.reservedQuantity -= reservation.quantity;

    const event: StockReleasedEvent = {
      aggregateId: this.id,
      eventName: 'StockReleased',
      occurredAt: new Date(),
      orderId,
      productId: this.props.productId,
      quantity: reservation.quantity,
    };

    this.addDomainEvent(event);
  }

  confirm(orderId: string): void {
    const reservation = this.props.reservations.find(
      (r) => r.orderId === orderId && r.status === 'PENDING',
    );

    if (!reservation) {
      throw new DomainException(
        `No pending reservation found for order ${orderId}`,
      );
    }

    reservation.status = 'CONFIRMED';

    this.props.reservedQuantity -= reservation.quantity;

    const event: StockConfimredEvent = {
      aggregateId: this.id,
      eventName: 'StockConfirmed',
      occurredAt: new Date(),
      orderId,
      productId: this.props.productId,
      quantity: reservation.quantity,
    };

    this.addDomainEvent(event);
  }
}
