import { Inject, Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { ClientProxy } from '@nestjs/microservices';
// import { timeout } from 'rxjs/internal/operators/timeout';

@Injectable()
export class OrdersService {
  constructor(@Inject('ORDERS_SERVICE') private rabbitClient: ClientProxy) {}
  placeOrder(order: CreateOrderDto) {
    this.rabbitClient.emit('order-placed', order);
    return { message: 'Order placed successfully' };
  }

  getOrders() {
    return this.rabbitClient.send({ cmd: 'fetch-orders' }, {});
    // .pipe(timeout(5000));
  }
  // create(createOrderDto: CreateOrderDto) {
  //   return 'This action adds a new order';
  // }
  // findAll() {
  //   return `This action returns all orders`;
  // }
  // findOne(id: number) {
  //   return `This action returns a #${id} order`;
  // }
  // update(id: number, updateOrderDto: UpdateOrderDto) {
  //   return `This action updates a #${id} order`;
  // }
  // remove(id: number) {
  //   return `This action removes a #${id} order`;
  // }
}
