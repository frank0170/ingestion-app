import { Inject, Injectable } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain';
import {
  GetOrderByCustomerIdQuery,
  GetOrderByCustomerIdResult,
} from '../queries/get-order-by-customer-id.query';
import { NotFoundException } from '../../../../shared/exceptions';

@Injectable()
export class GetOrderByCustomerIdUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository,
  ) {}

  async execute(
    query: GetOrderByCustomerIdQuery,
  ): Promise<GetOrderByCustomerIdResult[]> {
    const orders = await this.orderRepository.findByCustomerId(
      query.customerId,
    );

    if (!orders.length) {
      throw new NotFoundException('Order', query.customerId);
    }

    const objectOrders = orders.map((order) => ({
      orderId: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
      currency: order.currency,
      items: order.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    }));

    return objectOrders;
  }
}
