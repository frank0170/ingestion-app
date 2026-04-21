import { Module } from '@nestjs/common';
import { PrismaService } from '../../shared/infrastructure/prisma.service';
import { EventPublisherService } from '../../shared/infrastructure/event-publisher.service';
import { PrismaInventoryItemRepository } from './infrastructure/prisma-inventory.repository';
import { ReserveStockUseCase } from './application/use-cases/reserve-stock.use-case';
import { ReleaseStockUseCase } from './application/use-cases/release-stock.use-case';
import { InventoryOrderCreatedHandler } from './application/event-handlers/order-created.handler';
import { OUTBOX_REPOSITORY } from '../../shared/domain';
import { PrismaOutboxRepository } from '../../shared/infrastructure/prisma-outbox.repository';
import { INVENTORY_REPOSITORY } from './domain';
import { InventoryOrderCancelHandler } from './application/event-handlers/order-cancelled.handler';

@Module({
  providers: [
    PrismaService,
    EventPublisherService,
    {
      provide: INVENTORY_REPOSITORY,
      useClass: PrismaInventoryItemRepository,
    },
    {
      provide: OUTBOX_REPOSITORY,
      useClass: PrismaOutboxRepository,
    },
    ReserveStockUseCase,
    ReleaseStockUseCase,
    InventoryOrderCreatedHandler,
    InventoryOrderCancelHandler,
  ],
  exports: [ReserveStockUseCase, ReleaseStockUseCase],
})
export class InventoryModule {}
