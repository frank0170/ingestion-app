import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CreateOrderUseCase } from '../application/use-cases/create-order.use-case';
import { CreateOrderCommand } from '../application/commands/create-order.command';
import { CreateOrderResult } from '../application/commands/create-order.result';
import { GetOrderByCustomerIdUseCase } from '../application/use-cases/get-order-by-customer-id.use-case';
import { GetOrderByCustomerIdResult } from '../application/queries/get-order-by-customer-id.query';
import { GetOrderByIdUseCase } from '../application/use-cases/get-order-by-id.use-case';
import { GetOrderByIdResult } from '../application/queries/get-order-by-id.query';
import { CancelOrderByIdUseCase } from '../application/use-cases/cancel-order-by-id.use-case';

@Controller('orders')
export class OrderController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly getOrderByCustomerIdUseCase: GetOrderByCustomerIdUseCase,
    private readonly getOrderByIdUseCase: GetOrderByIdUseCase,
    private readonly cancelOrderByIdUseCase: CancelOrderByIdUseCase,
  ) {}

  @Post()
  async createOrder(
    @Body() body: CreateOrderCommand,
  ): Promise<CreateOrderResult> {
    return this.createOrderUseCase.execute(body);
  }

  @Get(':id')
  async getOrder(@Param('id') id: string): Promise<GetOrderByIdResult> {
    return this.getOrderByIdUseCase.execute({ orderId: id });
  }

  @Get('customer/:customerId')
  async getOrderByCustomerId(
    @Param('customerId') customerId: string,
  ): Promise<GetOrderByCustomerIdResult[]> {
    return this.getOrderByCustomerIdUseCase.execute({ customerId });
  }

  @Patch(':id/cancel')
  async cancelOrder(@Param('id') id: string): Promise<{ message: string }> {
    return this.cancelOrderByIdUseCase.execute({ orderId: id });
  }
}
