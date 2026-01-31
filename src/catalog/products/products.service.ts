// // src/catalog/products/products.service.ts
// import {
//   Injectable,
//   NotFoundException,
//   ConflictException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, ILike, QueryFailedError } from 'typeorm';
// import { Product } from './entities/product.entity';
// import { CreateProductDto } from './dto/create-product.dto';
// import { StockMovement } from './entities/stock-movement.entity';
// import { DataSource } from 'typeorm/browser';
// import { BadRequestException } from '@nestjs/common';

// @Injectable()
// export class ProductsService {
//   [x: string]: any;
//   constructor(
//     @InjectRepository(Product) private repo: Repository<Product>,
//     @InjectRepository(StockMovement) private moveRepo: Repository<StockMovement>,
//     private dataSource: DataSource,
//   ) { }


//   async create(dto: CreateProductDto) {
//     const exist = await this.repo.findOne({ where: { sku: dto.sku } });
//     if (exist) {
//       throw new ConflictException(`SKU "${dto.sku}" already exists`);
//     }

//     try {
//       const entity = this.repo.create({
//         sku: dto.sku,
//         product_name: dto.product_name,
//         product_price: dto.product_price,
//         barcode: dto.barcode,
//         product_quantity_amount: dto.product_quantity_amount,
//         product_image:
//           dto.product_image && dto.product_image.trim() !== ''
//             ? dto.product_image
//             : undefined,
//         product_discount: dto.product_discount,
//         note: dto.note,
//         product_type: dto.product_type,
//         category: dto.category,
//       });

//       return await this.repo.save(entity);
//     } catch (e) {
//       if (
//         e instanceof QueryFailedError &&
//         (e as any)?.driverError?.code === '23505'
//       ) {
//         throw new ConflictException(`SKU "${dto.sku}" already exists`);
//       }
//       throw e;
//     }
//   }


//   // 🔍 Search all (optional q)
//   async findAll(q?: string) {
//     if (q) {
//       return this.repo.find({
//         where: [
//           { product_name: ILike(`%${q}%`) }, // ⬅️ name => product_name
//           { sku: ILike(`%${q}%`) },
//           { barcode: ILike(`%${q}%`) },      // ⬅️ barcode နဲ့လည်းရှာလို့ရပေမယ့် optional
//         ],
//       });
//     }
//     return this.repo.find();
//   }


//   async findOne(id: string) {
//     const found = await this.repo.findOne({ where: { id } });
//     if (!found) throw new NotFoundException('Product not found');
//     return found;
//   }

//   // Optional helpers (useful for UI & tests)
//   async findBySku(sku: string) {
//     const found = await this.repo.findOne({ where: { sku } });
//     if (!found)
//       throw new NotFoundException(`Product with SKU "${sku}" not found`);
//     return found;
//   }

//   async update(id: string, patch: Partial<CreateProductDto>) {
//     const found = await this.findOne(id);

//     // If SKU is changing, ensure it doesn't collide
//     if (patch.sku && patch.sku !== found.sku) {
//       const clash = await this.repo.findOne({ where: { sku: patch.sku } });
//       if (clash)
//         throw new ConflictException(`SKU "${patch.sku}" already exists`);
//     }

//     Object.assign(found, patch);
//     try {
//       return await this.repo.save(found);
//     } catch (e) {
//       if (
//         e instanceof QueryFailedError &&
//         (e as any)?.driverError?.code === '23505'
//       ) {
//         throw new ConflictException(
//           'Duplicate value violates unique constraint',
//         );
//       }
//       throw e;
//     }
//   }

//   async remove(id: string) {
//     const found = await this.findOne(id);
//     await this.repo.remove(found);
//     return { deleted: true };
//   }


//   // ✅ IN (purchase/restock)
//   async stockIn(id: string, qty: number, note?: string, userName?: string) {
//     return this.applyStockDelta(id, +qty, 'IN', note ?? 'Restock', userName);
//   }

//   // ✅ OUT (sale)
//   async stockOut(id: string, qty: number, note?: string, userName?: string) {
//     return this.applyStockDelta(id, -qty, 'OUT', note ?? 'Sale', userName);
//   }

//   // ✅ ADJUST (absolute)
//   async adjustStock(id: string, finalQty: number, note?: string, userName?: string) {
//     if (!Number.isInteger(finalQty) || finalQty < 0) {
//       throw new BadRequestException('qty must be a non-negative integer');
//     }

//     return this.dataSource.transaction(async (manager) => {
//       const productRepo = manager.getRepository(Product);
//       const moveRepo = manager.getRepository(StockMovement);

//       const product = await productRepo.findOne({ where: { id } });
//       if (!product) throw new NotFoundException('Product not found');

//       const beforeQty = Number(product.product_quantity_amount ?? 0);
//       const afterQty = finalQty;

//       if (beforeQty === afterQty) return product;

//       product.product_quantity_amount = afterQty;
//       const saved = await productRepo.save(product);

//       await moveRepo.save(
//         moveRepo.create({
//           product_id: saved.id,
//           type: 'ADJUST',
//           qty: Math.abs(afterQty - beforeQty),
//           before_qty: beforeQty,
//           after_qty: afterQty,
//           note: note ?? 'Manual adjust',
//           user_name: userName ?? null,
//         }),
//       );

//       return saved;
//     });
//   }

//   // ✅ 핵심: delta-based update (transaction)
//   private async applyStockDelta(
//     id: string,
//     delta: number,
//     type: 'IN' | 'OUT',
//     note?: string,
//     userName?: string,
//   ) {
//     if (!Number.isInteger(delta) || delta === 0) {
//       throw new BadRequestException('qty must be a non-zero integer');
//     }

//     const qtyAbs = Math.abs(delta);

//     return this.dataSource.transaction(async (manager) => {
//       const productRepo = manager.getRepository(Product);
//       const moveRepo = manager.getRepository(StockMovement);

//       // product lock (race condition ကာကွယ်)
//       // Postgres မှာ row lock ရအောင် setLock သုံး
//       const product = await productRepo
//         .createQueryBuilder('p')
//         .setLock('pessimistic_write')
//         .where('p.id = :id', { id })
//         .getOne();

//       if (!product) throw new NotFoundException('Product not found');

//       const beforeQty = Number(product.product_quantity_amount ?? 0);
//       const afterQty = beforeQty + delta;

//       // OUT ဖြစ်ရင် stock မနည်းအောင်
//       if (afterQty < 0) {
//         throw new BadRequestException('Stock not enough');
//       }

//       product.product_quantity_amount = afterQty;
//       const saved = await productRepo.save(product);

//       await moveRepo.save(
//         moveRepo.create({
//           product_id: saved.id,
//           type,
//           qty: qtyAbs,
//           before_qty: beforeQty,
//           after_qty: afterQty,
//           note: note ?? null,
//           user_name: userName ?? null,
//         }),
//       );

//       return saved;
//     });
//   }
// }







import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, QueryFailedError, DataSource } from 'typeorm';

import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { StockMovement } from './entities/stock-movement.entity';

type MoveType = 'IN' | 'OUT' | 'ADJUST';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private repo: Repository<Product>,
    @InjectRepository(StockMovement) private moveRepo: Repository<StockMovement>,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateProductDto) {
    const exist = await this.repo.findOne({ where: { sku: dto.sku } });
    if (exist) throw new ConflictException(`SKU "${dto.sku}" already exists`);

    try {
      const entity = this.repo.create({
        sku: dto.sku,
        product_name: dto.product_name,
        product_price: dto.product_price,
        barcode: dto.barcode,
        product_quantity_amount: dto.product_quantity_amount,
        product_image:
          dto.product_image && dto.product_image.trim() !== ''
            ? dto.product_image
            : undefined,
        product_discount: dto.product_discount,
        note: dto.note,
        product_type: dto.product_type,
        category: dto.category,
      });

      const saved = await this.repo.save(entity);

      // ✅ OPTIONAL: initial movement record (အလိုမရှိရင် comment လုပ်နိုင်)
      const initQty = Number(saved.product_quantity_amount ?? 0);
      if (initQty !== 0) {
        await this.moveRepo.save(
          this.moveRepo.create({
            product_id: saved.id,
            type: 'ADJUST',
            qty: Math.abs(initQty),
            before_qty: 0,
            after_qty: initQty,
            note: 'Initial stock',
            user_name: null,
          }),
        );
      }

      return saved;
    } catch (e) {
      if (
        e instanceof QueryFailedError &&
        (e as any)?.driverError?.code === '23505'
      ) {
        throw new ConflictException(`SKU "${dto.sku}" already exists`);
      }
      throw e;
    }
  }

  // 🔍 Search all (optional q)
  async findAll(q?: string) {
    if (q) {
      return this.repo.find({
        where: [
          { product_name: ILike(`%${q}%`) },
          { sku: ILike(`%${q}%`) },
          { barcode: ILike(`%${q}%`) },
        ],
        order: { product_name: 'ASC' },
      });
    }
    return this.repo.find({ order: { product_name: 'ASC' } });
  }

  async findOne(id: string) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('Product not found');
    return found;
  }

  async findBySku(sku: string) {
    const found = await this.repo.findOne({ where: { sku } });
    if (!found)
      throw new NotFoundException(`Product with SKU "${sku}" not found`);
    return found;
  }

  async update(id: string, patch: Partial<CreateProductDto>) {
    const found = await this.findOne(id);

    // If SKU is changing, ensure it doesn't collide
    if (patch.sku && patch.sku !== found.sku) {
      const clash = await this.repo.findOne({ where: { sku: patch.sku } });
      if (clash)
        throw new ConflictException(`SKU "${patch.sku}" already exists`);
    }

    // stock change detection (if update contains product_quantity_amount)
    const beforeQty = Number(found.product_quantity_amount ?? 0);
    const nextQty =
      patch.product_quantity_amount === undefined || patch.product_quantity_amount === null
        ? undefined
        : Number(patch.product_quantity_amount);

    Object.assign(found, patch);

    try {
      const saved = await this.repo.save(found);

      // ✅ if quantity changed through update() -> record IN/OUT movement
      if (typeof nextQty === 'number' && Number.isFinite(nextQty) && nextQty !== beforeQty) {
        const delta = nextQty - beforeQty;
        const type: MoveType = delta > 0 ? 'IN' : 'OUT';
        const qtyAbs = Math.abs(delta);

        await this.moveRepo.save(
          this.moveRepo.create({
            product_id: saved.id,
            type,
            qty: qtyAbs,
            before_qty: beforeQty,
            after_qty: nextQty,
            note: patch.note ? `Update: ${patch.note}` : 'Stock changed by update',
            user_name: null,
          }),
        );
      }

      return saved;
    } catch (e) {
      if (
        e instanceof QueryFailedError &&
        (e as any)?.driverError?.code === '23505'
      ) {
        throw new ConflictException('Duplicate value violates unique constraint');
      }
      throw e;
    }
  }

  async remove(id: string) {
    // movements table has FK onDelete: CASCADE (if set) -> auto delete
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException('Product not found');
    return { deleted: true };
  }

  // ✅ Movements history list (frontend view page အတွက်)
  async listMovements(productId: string) {
    await this.findOne(productId);
    return this.moveRepo.find({
      where: { product_id: productId },
      order: { created_at: 'DESC' as any },
    });
  }

  // ✅ IN (purchase/restock)
  async stockIn(id: string, qty: number, note?: string, userName?: string) {
    return this.applyStockDelta(id, +qty, 'IN', note ?? 'Restock', userName);
  }

  // ✅ OUT (sale)
  async stockOut(id: string, qty: number, note?: string, userName?: string) {
    return this.applyStockDelta(id, -qty, 'OUT', note ?? 'Sale', userName);
  }

  // ✅ ADJUST (absolute final qty)
  async adjustStock(id: string, finalQty: number, note?: string, userName?: string) {
    if (!Number.isInteger(finalQty) || finalQty < 0) {
      throw new BadRequestException('qty must be a non-negative integer');
    }

    return this.dataSource.transaction(async (manager) => {
      const productRepo = manager.getRepository(Product);
      const moveRepo = manager.getRepository(StockMovement);

      const product = await productRepo.findOne({ where: { id } });
      if (!product) throw new NotFoundException('Product not found');

      const beforeQty = Number(product.product_quantity_amount ?? 0);
      const afterQty = finalQty;

      if (beforeQty === afterQty) return product;

      product.product_quantity_amount = afterQty;
      const saved = await productRepo.save(product);

      await moveRepo.save(
        moveRepo.create({
          product_id: saved.id,
          type: 'ADJUST',
          qty: Math.abs(afterQty - beforeQty),
          before_qty: beforeQty,
          after_qty: afterQty,
          note: note ?? 'Manual adjust',
          user_name: userName ?? null,
        }),
      );

      return saved;
    });
  }

  // ✅ core: delta-based stock update + movement (transaction + row lock)
  private async applyStockDelta(
    id: string,
    delta: number,
    type: 'IN' | 'OUT',
    note?: string,
    userName?: string,
  ) {
    // qty passed should be integer and not zero
    if (!Number.isInteger(delta) || delta === 0) {
      throw new BadRequestException('qty must be a non-zero integer');
    }

    const qtyAbs = Math.abs(delta);

    return this.dataSource.transaction(async (manager) => {
      const productRepo = manager.getRepository(Product);
      const moveRepo = manager.getRepository(StockMovement);

      const product = await productRepo
        .createQueryBuilder('p')
        .setLock('pessimistic_write')
        .where('p.id = :id', { id })
        .getOne();

      if (!product) throw new NotFoundException('Product not found');

      const beforeQty = Number(product.product_quantity_amount ?? 0);
      const afterQty = beforeQty + delta;

      if (afterQty < 0) {
        throw new BadRequestException('Stock not enough');
      }

      product.product_quantity_amount = afterQty;
      const saved = await productRepo.save(product);

      await moveRepo.save(
        moveRepo.create({
          product_id: saved.id,
          type,
          qty: qtyAbs,
          before_qty: beforeQty,
          after_qty: afterQty,
          note: note ?? null,
          user_name: userName ?? null,
        }),
      );

      return saved;
    });
  }
}

