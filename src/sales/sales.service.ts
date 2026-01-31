// src/sales/sales.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Sale } from './entities/sale.entity';

import { CreateSaleDto } from './dto/create-sale.dto';
import { Stock } from '../inventory/entities/stock.entity';
import { SaleItem } from './entities/sale-item.entity';

@Injectable()
export class SalesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Sale) private sales: Repository<Sale>,
    @InjectRepository(SaleItem) private saleItems: Repository<SaleItem>,
    @InjectRepository(Stock) private stocks: Repository<Stock>,
  ) {}

  async create(dto: CreateSaleDto) {
    if (!dto.items?.length) throw new BadRequestException('No items');

    return await this.dataSource.transaction(async (manager) => {
      let total = 0;
      for (const it of dto.items) {
        const stock = await manager.findOne(Stock, { where: { productId: it.productId }, lock: { mode: 'pessimistic_write' } });
        const qty = stock?.quantity ?? 0;
        if (qty < it.qty) throw new BadRequestException('Insufficient stock for product ' + it.productId);
      }

      const sale = manager.create(Sale, { total: 0, customerId: dto.customerId });
      await manager.save(sale);

      for (const it of dto.items) {
        const lineTotal = Number(it.price) * it.qty;
        total += lineTotal;

        const sItem = manager.create(SaleItem, {
          saleId: sale.id,
          productId: it.productId,
          qty: it.qty,
          price: it.price,
          lineTotal,
        });
        await manager.save(sItem);

        // deduct stock
        let stock = await manager.findOne(Stock, { where: { productId: it.productId }, lock: { mode: 'pessimistic_write' } });
        if (!stock) stock = manager.create(Stock, { productId: it.productId, quantity: 0 });
        stock.quantity = stock.quantity - it.qty;
        if (stock.quantity < 0) throw new BadRequestException('Stock race detected');
        await manager.save(stock);
      }

      sale.total = Number(total.toFixed(2));
      await manager.save(sale);
      return manager.findOne(Sale, { where: { id: sale.id }, relations: { items: true } });
    });
  }

  findById(id: string) {
    return this.sales.findOne({ where: { id }, relations: { items: true } });
  }
}
