// src/sales/sales.controller.ts
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../roles/role.enum';

@Controller('sales')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SalesController {
  constructor(private readonly service: SalesService) {}

  @Post()
  @Roles(Role.CASHIER, Role.ADMIN)
  checkout(@Body() dto: CreateSaleDto) {
    return this.service.create(dto);
  }

  @Get(':id')
  @Roles(Role.CASHIER, Role.ADMIN)
  get(@Param('id') id: string) {
    return this.service.findById(id);
  }
}
