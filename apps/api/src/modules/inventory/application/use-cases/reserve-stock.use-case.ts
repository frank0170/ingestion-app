import { Inject, Injectable, Logger } from '@nestjs/common';
import { INVENTORY_REPOSITORY, InventoryRepository } from '../../domain';
import { EventPublisherService } from 'apps/api/src/shared/infrastructure';
import { ReserveStockCommand } from '../commands/reserve-stock.command';
import { NotFoundException } from 'apps/api/src/shared/exceptions';

@Injectable()
export class ReserveStockUseCase {
  private readonly logger = new Logger(ReserveStockUseCase.name);

  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly inventoryRepository: InventoryRepository,
    private readonly eventPublisher: EventPublisherService,
  ) {}

  async execute(command: ReserveStockCommand): Promise<void> {
    for (const item of command.items) {
      const inventoryItem = await this.inventoryRepository.findByProductId(
        item.productId,
      );

      if (!inventoryItem) {
        throw new NotFoundException('InventoryItem', item.productId);
      }

      inventoryItem.reserve(command.orderId, item.quantity);

      await this.inventoryRepository.update(inventoryItem);
      await this.eventPublisher.publishEvents(inventoryItem);

      this.logger.log(
        `Reserved ${item.quantity} units of ${item.productId} for order ${command.orderId}`,
      );
    }
  }
}
