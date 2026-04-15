import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { OrderCreatedEvent } from '../../domain';

@Injectable()
export class OrderCreatedHandler {
  private readonly logger = new Logger(OrderCreatedHandler.name);

  @OnEvent('OrderCreated')
  handle(event: OrderCreatedEvent): void {
    this.logger.log(
      `Order created: ${event.aggregateId} for customer ${event.customerId} — total: ${event.totalAmount}`,
    );
  }
}
