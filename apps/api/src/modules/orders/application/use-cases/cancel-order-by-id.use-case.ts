import { Inject, Injectable } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain';
import { CancelOrderByIdCommand } from '../commands/cancel-order.command';
import { NotFoundException } from '../../../../shared/exceptions/not-found.exception';
import { EventPublisherService } from 'apps/api/src/shared/infrastructure';

@Injectable()
export class CancelOrderByIdUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository,
    private readonly eventPublisher: EventPublisherService,
  ) {}

  async execute(command: CancelOrderByIdCommand): Promise<{ message: string }> {
    const order = await this.orderRepository.findById(command.orderId);

    if (!order) {
      throw new NotFoundException('Order', command.orderId);
    }

    order.cancel();

    await this.orderRepository.update(order);

    await this.eventPublisher.publishEvents(order);

    return { message: `Order ${command.orderId} was cancelled.` };
  }
}
