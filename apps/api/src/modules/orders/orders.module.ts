import { Module } from '@nestjs/common';
import { PrismaService } from '../../shared/infrastructure/prisma.service';
import { PrismaOrderRepository } from './infrastructure/prisma-order.repository';
import { CreateOrderUseCase } from './application/use-cases/create-order.use-case';
import { ORDER_REPOSITORY } from './domain/order.repository';
import { OrderController } from './interface/order.controller';
import { GetOrderByCustomerIdUseCase } from './application/use-cases/get-order-by-customer-id.use-case';
import { GetOrderByIdUseCase } from './application/use-cases/get-order-by-id.use-case';
import { CancelOrderByIdUseCase } from './application/use-cases/cancel-order-by-id.use-case';
import { EventPublisherService } from '../../shared/infrastructure';
import { OrderCreatedHandler } from './application/event-handlers/order-created.handler';
import { OUTBOX_REPOSITORY } from '../../shared/domain';
import { PrismaOutboxRepository } from '../../shared/infrastructure/prisma-outbox.repository';

@Module({
  controllers: [OrderController],
  providers: [
    PrismaService,
    EventPublisherService,
    {
      provide: ORDER_REPOSITORY,
      useClass: PrismaOrderRepository,
    },
    {
      provide: OUTBOX_REPOSITORY,
      useClass: PrismaOutboxRepository,
    },
    CreateOrderUseCase,
    GetOrderByCustomerIdUseCase,
    GetOrderByIdUseCase,
    CancelOrderByIdUseCase,
    OrderCreatedHandler,
  ],
  exports: [
    CreateOrderUseCase,
    GetOrderByCustomerIdUseCase,
    GetOrderByIdUseCase,
    CancelOrderByIdUseCase,
  ],
})
export class OrdersModule {}
