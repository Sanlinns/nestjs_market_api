// src/inventory/inventory.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from './entities/stock.entity';
import { AdjustStockDto } from './dto/adjust-stock.dto';

@Injectable()
export class InventoryService {
  constructor(@InjectRepository(Stock) private repo: Repository<Stock>) {}

  async adjust(dto: AdjustStockDto) {
    let s = await this.repo.findOne({ where: { productId: dto.productId }});
    if (!s) s = this.repo.create({ productId: dto.productId, quantity: 0 });
    const newQty = s.quantity + dto.delta;
    if (newQty < 0) throw new BadRequestException('Insufficient stock');
    s.quantity = newQty;
    return this.repo.save(s);
  }

  getByProduct(productId: string) {
    return this.repo.findOne({ where: { productId } });
  }
}
