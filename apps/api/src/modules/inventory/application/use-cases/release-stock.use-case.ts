import { Inject, Injectable, Logger } from '@nestjs/common';
import { INVENTORY_REPOSITORY, InventoryRepository } from '../../domain';
import { EventPublisherService } from 'apps/api/src/shared/infrastructure';
import { ReleaseStockCommand } from '../commands/release-stock.command';

@Injectable()
export class ReleaseStockUseCase {
  private readonly logger = new Logger(ReleaseStockUseCase.name);

  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly inventoryRepository: InventoryRepository,
    private readonly eventPublisher: EventPublisherService,
  ) {}

  async execute(command: ReleaseStockCommand): Promise<void> {
    const inventoryItems = await this.inventoryRepository.findByOrderId(
      command.orderId,
    );

    if (!inventoryItems.length) return;

    for (const item of inventoryItems) {
      item.release(command.orderId);
      await this.inventoryRepository.update(item);
      await this.eventPublisher.publishEvents(item);
      this.logger.log(
        `Released stock for product ${item.productId} — order ${command.orderId}`,
      );
    }
  }
}
