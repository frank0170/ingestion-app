import { Module } from '@nestjs/common';
import { OrdersModule } from './modules/orders/orders.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaService } from './shared/infrastructure';
import { OUTBOX_REPOSITORY } from './shared/domain';
import { PrismaOutboxRepository } from './shared/infrastructure/prisma-outbox.repository';
import { ScheduleModule } from '@nestjs/schedule';
import { OutboxProcessorService } from './shared/infrastructure/outbox-processor.service';
import { InventoryModule } from './modules/inventory/inventory.module';

@Module({
  imports: [
    OrdersModule,
    InventoryModule,
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
    }),
    ScheduleModule.forRoot(),
  ],
  providers: [
    PrismaService,
    { provide: OUTBOX_REPOSITORY, useClass: PrismaOutboxRepository },
    OutboxProcessorService,
  ],
  exports: [
    {
      provide: OUTBOX_REPOSITORY,
      useClass: PrismaOutboxRepository,
    },
  ],
})
export class AppModule {}
