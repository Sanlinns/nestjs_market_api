import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../auth/entities/user.entity';
import { Category } from '../catalog/categories/entities/category.entity';
import { Product } from '../catalog/products/entities/product.entity';
import { Stock } from '../inventory/entities/stock.entity';
import { Sale } from '../sales/entities/sale.entity';
import { SaleItem } from 'src/sales/entities/sale-item.entity';


export const typeOrmConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: config.get<string>('DB_HOST'),
  port: config.get<number>('DB_PORT'),
  username: config.get<string>('DB_USER'),
  password: config.get<string>('DB_PASS'),
  database: config.get<string>('DB_NAME'),
  entities: [User, Category, Product, Stock, Sale, SaleItem],
  autoLoadEntities:true,
  synchronize: true, // dev only; use migrations in prod
  logging: false,
});
