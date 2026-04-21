import { Injectable, Logger } from '@nestjs/common';
import { ReserveStockUseCase } from '../use-cases/reserve-stock.use-case';
import { OnEvent } from '@nestjs/event-emitter';
import { OrderCreatedEvent } from '../../../orders/domain';

@Injectable()
export class InventoryOrderCreatedHandler {
  private readonly logger = new Logger(InventoryOrderCreatedHandler.name);

  constructor(private readonly reserveStockUseCase: ReserveStockUseCase) {}

  @OnEvent('OrderCreated')
  async handle(event: OrderCreatedEvent): Promise<void> {
    this.logger.log(
      `Reacting to OrderCreated — reserving stock for order ${event.aggregateId}`,
    );

    await this.reserveStockUseCase.execute({
      orderId: event.aggregateId,
      items: event.items,
    });
  }
}
