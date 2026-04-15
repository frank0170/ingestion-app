import { Inject, Injectable } from '@nestjs/common';
import {
  CreateOrderCommand,
  CreateOrderItemDto,
} from '../commands/create-order.command';
import { CreateOrderResult } from '../commands/create-order.result';
import { Order } from '../../domain/order.entity';
import {
  ORDER_REPOSITORY,
  OrderRepository,
} from '../../domain/order.repository';
import { EventPublisherService } from 'apps/api/src/shared/infrastructure';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
    private readonly eventPublisher: EventPublisherService,
  ) {}

  async execute(command: CreateOrderCommand): Promise<CreateOrderResult> {
    const totalAmount = this.calculateTotal(command.items);

    const order = Order.create({
      customerId: command.customerId,
      items: command.items,
      totalAmount,
      currency: command.currency,
    });

    await this.orderRepository.save(order);

    await this.eventPublisher.publishEvents(order);

    return {
      orderId: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
    };
  }

  private calculateTotal(items: CreateOrderItemDto[]): number {
    return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }
}
