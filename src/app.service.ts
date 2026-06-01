import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './order.dto';

@Injectable()
export class AppService {
  orders: CreateOrderDto[] = [];
  handleOrderPlaced(order: CreateOrderDto) {
    console.log(`Received a new order - customer: ${order.email}`);
    this.orders.push(order);
  }

  getOrders() {
    return this.orders;
  }
}
