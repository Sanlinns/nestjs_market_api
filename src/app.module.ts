import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './database/typeorm.config';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './catalog/products/products.module';
import { SalesModule } from './sales/sales.module';
import { TimecardModule } from './timecard/timecard.module';
import { ScheduleModule } from './schedule/schedule.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
    AuthModule,
    ProductsModule,
    SalesModule,
    TimecardModule,
    ScheduleModule,


  ],
})
export class AppModule { }



