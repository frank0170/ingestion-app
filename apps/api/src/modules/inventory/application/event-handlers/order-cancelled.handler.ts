import { Injectable, Logger } from '@nestjs/common';
import { ReleaseStockUseCase } from '../use-cases/release-stock.use-case';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class InventoryOrderCancelHandler {
  private readonly logger = new Logger(InventoryOrderCancelHandler.name);

  constructor(private readonly releaseStockUseCase: ReleaseStockUseCase) {}

  @OnEvent('OrderCancelled')
  async handle(event: { aggregateId: string }): Promise<void> {
    this.logger.log(
      `Reacting to OrderCancelled — releasing stock for order ${event.aggregateId}`,
    );

    await this.releaseStockUseCase.execute({
      orderId: event.aggregateId,
    });
  }
}
