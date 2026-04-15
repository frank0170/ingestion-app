import { Inject, Injectable } from '@nestjs/common';
import {
  ORDER_REPOSITORY,
  OrderRepository,
} from '../../domain/order.repository';
import { NotFoundException } from '../../../../shared/exceptions';
import {
  GetOrderByIdQuery,
  GetOrderByIdResult,
} from '../queries/get-order-by-id.query';

@Injectable()
export class GetOrderByIdUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository,
  ) {}

  async execute(query: GetOrderByIdQuery): Promise<GetOrderByIdResult> {
    const order = await this.orderRepository.findById(query.orderId);

    if (!order) {
      throw new NotFoundException('Order', query.orderId);
    }

    return {
      orderId: order.id,
      customerId: order.customerId,
      status: order.status,
      totalAmount: order.totalAmount,
      currency: order.currency,
      items: order.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };
  }
}
